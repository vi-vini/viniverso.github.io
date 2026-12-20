# SPDX-License-Identifier: GPL-3.0-or-later
"""Ponte Viniverso: manda a cena do Blender, com as instâncias do Geometry Nodes,
ao vivo para uma página three.js por WebSocket (127.0.0.1).

Painel: Vista 3D > barra lateral (tecla N) > aba "Ponte".
"""

bl_info = {  # usado só na instalação antiga (Blender 4.1 ou mais velho)
    "name": "Ponte Viniverso (Geometry Nodes para three.js)",
    "author": "Viniverso",
    "version": (0, 1, 0),
    "blender": (4, 2, 0),
    "location": "Vista 3D > barra lateral > Ponte",
    "description": "Manda malhas e instâncias do Geometry Nodes ao vivo para o three.js",
    "category": "Import-Export",
}

import json
import time

import bpy
from bpy.app.handlers import persistent

from . import cena as _cena
from . import servidor as _servidor


class _Estado:
    servidor = None
    espelho = None
    sujos = {}
    primeiro = 0.0
    ultimo = 0.0
    mandar_entradas = False
    tudo = False
    erro = ""
    enviados = 0
    ultimos_clientes = 0


E = _Estado()

ATRASO = 0.06        # espera o usuário parar de mexer por 60 ms...
ATRASO_MAXIMO = 0.2  # ...mas manda no máximo a cada 200 ms enquanto ele arrasta


# ---------------------------------------------------------------- handlers
@persistent
def _ao_atualizar(scene, depsgraph):
    if E.servidor is None:
        return
    agora = time.monotonic()
    marcou = False
    for u in depsgraph.updates:
        idd = u.id
        if isinstance(idd, bpy.types.Object):
            nome = idd.original.name if idd.original else idd.name
            if u.is_updated_geometry:
                E.sujos[nome] = "geometria"
            elif u.is_updated_transform and E.sujos.get(nome) != "geometria":
                E.sujos[nome] = "transformacao"
            else:
                continue
            marcou = True
            if any(m.type == "NODES" for m in idd.modifiers):
                E.mandar_entradas = True
        elif isinstance(idd, bpy.types.Material):
            E.tudo = True
            marcou = True
    if marcou:
        if not E.primeiro:
            E.primeiro = agora
        E.ultimo = agora


@persistent
def _ao_abrir_arquivo(*_args):
    if E.servidor is None:
        return
    E.espelho.esquecer()
    E.servidor.transmitir(_cena.empacotar({"tipo": "limpar"}))
    E.tudo = True
    E.mandar_entradas = True
    E.primeiro = E.ultimo = time.monotonic()


# ---------------------------------------------------------------- laço na thread principal
def _mandar_tudo_para(cliente_id):
    E.servidor.enviar(cliente_id, _cena.ola())
    E.servidor.enviar(cliente_id, _cena.empacotar({"tipo": "limpar"}))
    for msg in E.espelho.varrer(tudo=True):
        E.servidor.enviar(cliente_id, msg)
    E.servidor.enviar(cliente_id, E.espelho.entradas())


def processar_entrada():
    """Trata o que chegou dos navegadores. Roda na thread principal."""
    while True:
        try:
            tipo, cid, texto = E.servidor.entrada.get_nowait()
        except Exception:
            break
        if tipo == "conectou":
            _mandar_tudo_para(cid)
            continue
        try:
            msg = json.loads(texto)
        except ValueError:
            continue
        t = msg.get("tipo")
        if t == "definir":
            ok = _cena.aplicar_entrada(msg.get("objeto", ""), msg.get("modificador", ""),
                                       msg.get("id", ""), msg.get("valor"))
            if not ok:
                E.erro = f"entrada não encontrada: {msg.get('objeto')} / {msg.get('id')}"
        elif t == "reenviar":
            _mandar_tudo_para(cid)


def descarregar(forcar=False):
    """Manda o que mudou, respeitando o atraso. Roda na thread principal."""
    if not (E.sujos or E.tudo):
        return
    agora = time.monotonic()
    if not forcar and agora - E.ultimo < ATRASO and agora - E.primeiro < ATRASO_MAXIMO:
        return
    sujos, tudo = E.sujos, E.tudo
    E.sujos, E.tudo, E.primeiro = {}, False, 0.0
    if E.servidor.quantos() == 0:
        return
    for msg in E.espelho.varrer(sujos=sujos, tudo=tudo):
        E.servidor.transmitir(msg)
        E.enviados += 1
    if E.mandar_entradas or tudo:
        E.mandar_entradas = False
        E.servidor.transmitir(E.espelho.entradas())


def _redesenhar_painel():
    try:
        for janela in bpy.context.window_manager.windows:
            for area in janela.screen.areas:
                if area.type == "VIEW_3D":
                    area.tag_redraw()
    except (AttributeError, ReferenceError):
        pass


def _tick():
    if E.servidor is None or not E.servidor.rodando:
        return None
    try:
        processar_entrada()
        descarregar()
        if E.servidor.quantos() != E.ultimos_clientes:
            E.ultimos_clientes = E.servidor.quantos()
            _redesenhar_painel()
    except Exception as exc:  # nunca deixar o timer morrer
        E.erro = f"{type(exc).__name__}: {exc}"
        print("[Ponte Viniverso]", E.erro)
    return 0.03


def iniciar(porta=8765):
    if E.servidor is not None:
        return
    import os
    pagina = os.path.join(os.path.dirname(__file__), "pagina")
    s = _servidor.Servidor(porta=porta, pasta_pagina=pagina)
    s.iniciar()  # levanta OSError se a porta estiver ocupada
    E.servidor = s
    E.espelho = _cena.Espelho()
    E.sujos, E.tudo, E.erro, E.enviados = {}, False, "", 0
    if _ao_atualizar not in bpy.app.handlers.depsgraph_update_post:
        bpy.app.handlers.depsgraph_update_post.append(_ao_atualizar)
    if _ao_abrir_arquivo not in bpy.app.handlers.load_post:
        bpy.app.handlers.load_post.append(_ao_abrir_arquivo)
    if not bpy.app.timers.is_registered(_tick):
        bpy.app.timers.register(_tick, first_interval=0.05, persistent=True)


def parar():
    if E.servidor is not None:
        E.servidor.parar()
    E.servidor = None
    if _ao_atualizar in bpy.app.handlers.depsgraph_update_post:
        bpy.app.handlers.depsgraph_update_post.remove(_ao_atualizar)
    if _ao_abrir_arquivo in bpy.app.handlers.load_post:
        bpy.app.handlers.load_post.remove(_ao_abrir_arquivo)
    if bpy.app.timers.is_registered(_tick):
        bpy.app.timers.unregister(_tick)


# ---------------------------------------------------------------- operadores
class PONTE_OT_iniciar(bpy.types.Operator):
    bl_idname = "ponte_viniverso.iniciar"
    bl_label = "Iniciar ponte"
    bl_description = "Abre o servidor local para a página three.js se conectar"

    def execute(self, context):
        try:
            iniciar(context.window_manager.ponte_porta)
        except OSError as exc:
            self.report({"ERROR"}, f"Não abriu a porta {context.window_manager.ponte_porta}: {exc}")
            return {"CANCELLED"}
        self.report({"INFO"}, f"Ponte aberta em ws://localhost:{context.window_manager.ponte_porta}")
        return {"FINISHED"}


class PONTE_OT_parar(bpy.types.Operator):
    bl_idname = "ponte_viniverso.parar"
    bl_label = "Parar ponte"

    def execute(self, context):
        parar()
        return {"FINISHED"}


class PONTE_OT_reenviar(bpy.types.Operator):
    bl_idname = "ponte_viniverso.reenviar"
    bl_label = "Reenviar tudo"
    bl_description = "Manda a cena inteira de novo para todas as páginas conectadas"

    def execute(self, context):
        if E.servidor is not None:
            E.tudo = True
            E.mandar_entradas = True
            descarregar(forcar=True)
        return {"FINISHED"}


class PONTE_OT_exportar(bpy.types.Operator):
    bl_idname = "ponte_viniverso.exportar"
    bl_label = "Exportar .glb para o site"
    bl_description = ("Exporta a cena em .glb com as instâncias do Geometry Nodes "
                      "como EXT_mesh_gpu_instancing (InstancedMesh no three.js)")

    def execute(self, context):
        caminho = bpy.path.abspath(context.window_manager.ponte_arquivo)
        if not caminho or caminho.startswith("//"):
            self.report({"ERROR"}, "Salve o .blend primeiro ou escolha um caminho completo")
            return {"CANCELLED"}
        exportar_glb(caminho)
        self.report({"INFO"}, f"Exportado: {caminho}")
        return {"FINISHED"}


def exportar_glb(caminho, so_selecionados=False):
    desejado = {
        "filepath": caminho,
        "export_format": "GLB",
        "export_apply": True,
        "export_gn_mesh": True,        # Geometry Nodes Instances (Experimental)
        "export_gpu_instances": True,  # EXT_mesh_gpu_instancing
        "use_selection": so_selecionados,
        "export_yup": True,
    }
    existentes = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    args = {k: v for k, v in desejado.items() if k in existentes}
    return bpy.ops.export_scene.gltf(**args)


# ---------------------------------------------------------------- painel
class PONTE_PT_painel(bpy.types.Panel):
    bl_label = "Ponte three.js"
    bl_idname = "PONTE_PT_painel"
    bl_space_type = "VIEW_3D"
    bl_region_type = "UI"
    bl_category = "Ponte"

    def draw(self, context):
        wm = context.window_manager
        col = self.layout.column()
        if E.servidor is None:
            col.prop(wm, "ponte_porta")
            col.operator(PONTE_OT_iniciar.bl_idname, icon="PLAY")
        else:
            col.label(text=f"Abra no navegador: localhost:{E.servidor.porta}", icon="LINKED")
            op = col.operator("wm.url_open", text="Abrir a página", icon="URL")
            op.url = f"http://localhost:{E.servidor.porta}"
            col.label(text=f"Páginas conectadas: {E.servidor.quantos()}")
            col.operator(PONTE_OT_reenviar.bl_idname, icon="FILE_REFRESH")
            col.operator(PONTE_OT_parar.bl_idname, icon="PAUSE")
        if E.erro:
            col.label(text=E.erro, icon="ERROR")
        col.separator()
        col.label(text="Versão final para o site:")
        col.prop(wm, "ponte_arquivo", text="")
        col.operator(PONTE_OT_exportar.bl_idname, icon="EXPORT")


_classes = (PONTE_OT_iniciar, PONTE_OT_parar, PONTE_OT_reenviar, PONTE_OT_exportar, PONTE_PT_painel)


def register():
    for c in _classes:
        bpy.utils.register_class(c)
    bpy.types.WindowManager.ponte_porta = bpy.props.IntProperty(
        name="Porta", default=8765, min=1024, max=65535)
    bpy.types.WindowManager.ponte_arquivo = bpy.props.StringProperty(
        name="Arquivo", default="//ponte-export.glb", subtype="FILE_PATH")


def unregister():
    parar()
    del bpy.types.WindowManager.ponte_arquivo
    del bpy.types.WindowManager.ponte_porta
    for c in reversed(_classes):
        bpy.utils.unregister_class(c)
