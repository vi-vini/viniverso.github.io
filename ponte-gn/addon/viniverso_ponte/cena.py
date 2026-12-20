# SPDX-License-Identifier: GPL-3.0-or-later
"""Lê a cena avaliada do Blender e monta as mensagens binárias da ponte.

Formato de cada mensagem (um quadro WebSocket binário):
    uint32 little-endian  tamanho do cabeçalho JSON
    cabeçalho JSON (utf-8), completado com espaços até múltiplo de 4
    arrays crus, um depois do outro, cada um alinhado em 4 bytes
O cabeçalho lista os arrays em "buffers": nome, tipo (f32 ou u32), início e quantidade.

Coordenadas e matrizes vão no sistema do Blender (Z para cima). A página three.js
gira tudo -90 graus em X. Matrizes vão em ordem de coluna, como o three.js lê.
"""

import hashlib
import json
import struct

import bpy
import numpy as np

PROTOCOLO = 1


# ---------------------------------------------------------------- empacotar
def empacotar(cabecalho, arrays=()):
    """arrays: lista de (nome, np.ndarray float32 ou uint32)."""
    descritores = []
    partes = []
    deslocamento = 0
    for nome, arr in arrays:
        arr = np.ascontiguousarray(arr)
        if arr.dtype == np.float32:
            tipo = "f32"
        elif arr.dtype == np.uint32:
            tipo = "u32"
        else:
            raise TypeError(f"{nome}: tipo {arr.dtype} não suportado")
        dados = arr.tobytes()
        descritores.append({"nome": nome, "tipo": tipo, "inicio": deslocamento, "n": int(arr.size)})
        partes.append(dados)
        deslocamento += len(dados)  # sempre múltiplo de 4
    cab = dict(cabecalho)
    cab["buffers"] = descritores
    texto = json.dumps(cab, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    texto += b" " * ((4 - len(texto) % 4) % 4)
    return struct.pack("<I", len(texto)) + texto + b"".join(partes)


def matriz_coluna(m):
    """mathutils.Matrix 4x4 -> lista de 16 floats em ordem de coluna."""
    return [m[r][c] for c in range(4) for r in range(4)]


# ---------------------------------------------------------------- malhas
def ler_malha(obj_avaliado):
    """Devolve dict com arrays por canto (corner) e índices dos triângulos, ou None.

    Usa um vértice por canto (loop) para manter normais divididas e costuras de UV.
    """
    try:
        me = obj_avaliado.to_mesh()
    except RuntimeError:
        return None
    if me is None:
        return None
    try:
        if len(me.polygons) == 0:
            return None
        me.calc_loop_triangles()
        ntri = len(me.loop_triangles)
        if ntri == 0:
            return None
        nloops = len(me.loops)

        indices = np.empty(ntri * 3, dtype=np.int32)
        me.loop_triangles.foreach_get("loops", indices)

        vidx = np.empty(nloops, dtype=np.int32)
        me.loops.foreach_get("vertex_index", vidx)
        co = np.empty(len(me.vertices) * 3, dtype=np.float32)
        me.vertices.foreach_get("co", co)
        posicoes = co.reshape(-1, 3)[vidx].reshape(-1)

        normais = np.empty(nloops * 3, dtype=np.float32)
        if hasattr(me, "corner_normals"):  # Blender 4.1 ou mais novo
            me.corner_normals.foreach_get("vector", normais)
        else:  # Blender 4.0 ou mais velho
            me.calc_normals_split()
            me.loops.foreach_get("normal", normais)

        arrays = [
            ("position", posicoes),
            ("normal", normais),
        ]
        uv = me.uv_layers.active
        if uv is not None:
            uvs = np.empty(nloops * 2, dtype=np.float32)
            uv.uv.foreach_get("vector", uvs)
            arrays.append(("uv", uvs))
        arrays.append(("index", indices.astype(np.uint32)))
        return {"arrays": arrays, "triangulos": ntri, "material": ler_material(obj_avaliado, me)}
    finally:
        obj_avaliado.to_mesh_clear()


def ler_material(obj, me):
    """Primeiro material: cor base, rugosidade, metal (Principled BSDF ou cor do viewport)."""
    mat = None
    if len(me.materials) > 0 and me.materials[0] is not None:
        mat = me.materials[0]
    elif obj.material_slots and obj.material_slots[0].material is not None:
        mat = obj.material_slots[0].material
    if mat is None:
        return {"cor": [0.8, 0.8, 0.8], "rugosidade": 0.6, "metal": 0.0}
    cor = list(mat.diffuse_color)[:3]
    rug = float(mat.roughness)
    metal = float(mat.metallic)
    if mat.use_nodes and mat.node_tree is not None:
        for no in mat.node_tree.nodes:
            if no.type == "BSDF_PRINCIPLED":
                cor = list(no.inputs["Base Color"].default_value)[:3]
                rug = float(no.inputs["Roughness"].default_value)
                metal = float(no.inputs["Metallic"].default_value)
                break
    return {"nome": mat.name, "cor": cor, "rugosidade": rug, "metal": metal}


def assinatura(arrays):
    h = hashlib.blake2b(digest_size=12)
    for nome, arr in arrays:
        h.update(nome.encode())
        h.update(np.ascontiguousarray(arr).tobytes())
    return h.hexdigest()


# ---------------------------------------------------------------- entradas do Geometry Nodes
_TIPOS_ACEITOS = {
    "NodeSocketFloat": "float",
    "NodeSocketInt": "int",
    "NodeSocketBool": "bool",
    "NodeSocketVector": "vetor",
    "NodeSocketColor": "cor",
}


def _soquete_novo(mod, ident):
    """Blender 5.2+: os valores ficam em mod.properties.inputs.<identificador>.value."""
    props = getattr(mod, "properties", None)
    entradas = getattr(props, "inputs", None) if props is not None else None
    if entradas is None:
        return None
    s = getattr(entradas, ident, None)
    return s if s is not None and hasattr(s, "value") else None


def ler_valor(mod, ident):
    s = _soquete_novo(mod, ident)
    if s is not None:
        return s.value
    return mod[ident]  # Blender 4.x / 5.0 / 5.1: propriedades do próprio modificador


def gravar_valor(mod, ident, valor):
    atual = ler_valor(mod, ident)
    if hasattr(atual, "__len__") and not isinstance(atual, str):
        novo = [float(v) for v in valor][: len(atual)]
    elif isinstance(atual, bool):
        novo = bool(valor)
    elif isinstance(atual, int):
        novo = int(round(float(valor)))
    else:
        novo = float(valor)
    s = _soquete_novo(mod, ident)
    if s is not None:
        s.value = novo
    else:
        mod[ident] = novo


def ler_entradas(obj):
    """Entradas simples dos modificadores de nós de um objeto."""
    saida = []
    for mod in obj.modifiers:
        if mod.type != "NODES" or mod.node_group is None:
            continue
        itens = []
        for item in mod.node_group.interface.items_tree:
            if getattr(item, "item_type", "") != "SOCKET" or item.in_out != "INPUT":
                continue
            tipo = _TIPOS_ACEITOS.get(item.socket_type)
            if tipo is None:
                continue
            ident = item.identifier
            try:
                valor = ler_valor(mod, ident)
            except (KeyError, TypeError):
                continue
            if hasattr(valor, "__len__") and not isinstance(valor, str):
                valor = [float(v) for v in valor]
            elif tipo == "bool":
                valor = bool(valor)
            elif tipo == "int":
                valor = int(valor)
            else:
                valor = float(valor)
            entrada = {"id": ident, "nome": item.name, "tipo": tipo, "valor": valor}
            for campo, chave in (("min_value", "min"), ("max_value", "max")):
                v = getattr(item, campo, None)
                if v is not None:
                    entrada[chave] = v
            itens.append(entrada)
        if itens:
            saida.append({"objeto": obj.name, "modificador": mod.name, "entradas": itens})
    return saida


def aplicar_entrada(nome_objeto, nome_modificador, ident, valor):
    obj = bpy.data.objects.get(nome_objeto)
    if obj is None:
        return False
    mod = obj.modifiers.get(nome_modificador)
    if mod is None or mod.type != "NODES":
        return False
    try:
        gravar_valor(mod, ident, valor)
    except (KeyError, TypeError, ValueError):
        return False
    obj.update_tag()
    return True


# ---------------------------------------------------------------- estado e varredura
class Espelho:
    """Lembra o que já foi mandado, para mandar só o que mudou."""

    def __init__(self):
        self.objetos_enviados = set()   # nomes de objetos com malha própria
        self.pais_enviados = set()      # nomes de objetos com instâncias
        self.prototipos = {}            # chave do grupo -> assinatura da malha mandada

    def esquecer(self):
        self.__init__()

    def varrer(self, sujos=None, tudo=False):
        """Lê o depsgraph e devolve a lista de mensagens (bytes) a mandar.

        sujos: dict nome_objeto -> "geometria" ou "transformacao". Com tudo=True, manda a cena toda.
        """
        dg = bpy.context.evaluated_depsgraph_get()
        sujos = sujos or {}
        mensagens = []
        presentes = set()
        pais_presentes = set()
        grupos = {}  # pai -> {chave: {"obj": obj, "dados": data, "matrizes": []}}

        for inst in dg.object_instances:
            if inst.is_instance:
                pai = inst.parent
                if pai is None:
                    continue
                nome_pai = pai.original.name if pai.original else pai.name
                pais_presentes.add(nome_pai)
                if not (tudo or nome_pai in sujos or nome_pai not in self.pais_enviados):
                    continue
                ob = inst.object
                if ob.type != "MESH" or ob.data is None:
                    continue
                chave = f"{nome_pai}|{ob.name}|{ob.data.name}"
                g = grupos.setdefault(nome_pai, {}).setdefault(chave, {"obj": ob, "matrizes": []})
                g["matrizes"].append(matriz_coluna(inst.matrix_world))
                continue

            ob = inst.object
            nome = ob.original.name if ob.original else ob.name
            if ob.type != "MESH":
                continue
            presentes.add(nome)
            tipo_sujo = "geometria" if tudo else sujos.get(nome)
            if tipo_sujo is None and nome in self.objetos_enviados:
                continue
            matriz = matriz_coluna(ob.matrix_world)
            if tipo_sujo == "transformacao" and nome in self.objetos_enviados:
                mensagens.append(empacotar({"tipo": "transformacao", "nome": nome, "matriz": matriz}))
                continue
            malha = ler_malha(ob)
            if malha is None:
                if nome in self.objetos_enviados:
                    mensagens.append(empacotar({"tipo": "remover", "nome": nome}))
                    self.objetos_enviados.discard(nome)
                continue
            mensagens.append(empacotar(
                {"tipo": "malha", "nome": nome, "matriz": matriz, "material": malha["material"],
                 "triangulos": malha["triangulos"]},
                malha["arrays"],
            ))
            self.objetos_enviados.add(nome)

        # instâncias agrupadas por pai
        for nome_pai in sorted(pais_presentes | self.pais_enviados):
            if nome_pai not in pais_presentes:
                # o pai sumiu ou parou de gerar instâncias
                mensagens.append(empacotar({"tipo": "instancias", "pai": nome_pai, "grupos": []}))
                self.pais_enviados.discard(nome_pai)
                continue
            if not (tudo or nome_pai in sujos or nome_pai not in self.pais_enviados):
                continue
            descr_grupos = []
            arrays = []
            for i, (chave, g) in enumerate(sorted(grupos.get(nome_pai, {}).items())):
                matrizes = np.asarray(g["matrizes"], dtype=np.float32).reshape(-1)
                desc = {"chave": chave, "objeto": g["obj"].name, "quantas": len(g["matrizes"])}
                arrays.append((f"m{i}", matrizes))
                desc["matrizes"] = f"m{i}"
                malha = ler_malha(g["obj"])
                if malha is not None:
                    sig = assinatura(malha["arrays"])
                    if tudo or self.prototipos.get(chave) != sig:
                        desc["malha"] = {"material": malha["material"], "triangulos": malha["triangulos"]}
                        for nome_arr, arr in malha["arrays"]:
                            arrays.append((f"p{i}_{nome_arr}", arr))
                        self.prototipos[chave] = sig
                descr_grupos.append(desc)
            mensagens.append(empacotar({"tipo": "instancias", "pai": nome_pai, "grupos": descr_grupos}, arrays))
            self.pais_enviados.add(nome_pai)

        # objetos que sumiram da cena
        for nome in sorted(self.objetos_enviados - presentes):
            mensagens.append(empacotar({"tipo": "remover", "nome": nome}))
            self.objetos_enviados.discard(nome)
        return mensagens

    def entradas(self):
        objs = [o for o in bpy.context.view_layer.objects if any(m.type == "NODES" for m in o.modifiers)]
        lista = []
        for o in objs:
            lista.extend(ler_entradas(o))
        return empacotar({"tipo": "entradas", "objetos": lista})


def ola():
    return empacotar({
        "tipo": "ola",
        "protocolo": PROTOCOLO,
        "blender": bpy.app.version_string,
        "cena": bpy.context.scene.name,
        "arquivo": bpy.path.basename(bpy.data.filepath) or "(sem nome)",
        "unidade": bpy.context.scene.unit_settings.scale_length,
    })
