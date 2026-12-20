# SPDX-License-Identifier: GPL-3.0-or-later
"""Cria a cena de teste da Ponte Viniverso.

No Blender: aba Scripting > abrir este arquivo > Run Script.
Ou pelo terminal: blender --background --python criar_cena_teste.py -- saida.blend

Monta um chão com Geometry Nodes que espalha pedras (Instance on Points).
O modificador tem quatro entradas para testar os controles da página:
Densidade, Escala, Semente e Mostrar chão.
"""

import math
import sys

import bpy


def soquete(lista, nome):
    """Soquete visível com esse nome (funciona com os nós antigos e os do Blender 5)."""
    for s in lista:
        if s.name == nome and getattr(s, "enabled", True) and not getattr(s, "is_unavailable", False):
            return s
    raise KeyError(nome)


def material(nome, cor, rugosidade=0.7, metal=0.0):
    mat = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*cor, 1.0)
    bsdf.inputs["Roughness"].default_value = rugosidade
    bsdf.inputs["Metallic"].default_value = metal
    mat.diffuse_color = (*cor, 1.0)
    return mat


def limpar():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for ng in list(bpy.data.node_groups):
        bpy.data.node_groups.remove(ng)


def criar():
    limpar()
    cena = bpy.context.scene

    # pedra que vai ser instanciada (fica escondida; o Geometry Nodes usa ela)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=(0, 0, -5))
    pedra = bpy.context.active_object
    pedra.name = "Pedra"
    pedra.scale = (1.0, 0.8, 0.55)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_flat()
    pedra.data.materials.append(material("Pedra cinza", (0.42, 0.40, 0.37), 0.85))
    pedra.hide_set(True)
    pedra.hide_render = True

    # chão com o modificador
    bpy.ops.mesh.primitive_plane_add(size=4.0, location=(0, 0, 0))
    chao = bpy.context.active_object
    chao.name = "Chao"
    chao.data.materials.append(material("Areia", (0.62, 0.52, 0.36), 0.95))

    ng = bpy.data.node_groups.new("Espalhar pedras", "GeometryNodeTree")
    it = ng.interface
    it.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    densidade = it.new_socket("Densidade", in_out="INPUT", socket_type="NodeSocketFloat")
    densidade.default_value, densidade.min_value, densidade.max_value = 8.0, 0.0, 200.0
    escala = it.new_socket("Escala", in_out="INPUT", socket_type="NodeSocketFloat")
    escala.default_value, escala.min_value, escala.max_value = 0.12, 0.01, 1.0
    semente = it.new_socket("Semente", in_out="INPUT", socket_type="NodeSocketInt")
    semente.default_value, semente.min_value, semente.max_value = 0, 0, 1000
    mostrar = it.new_socket("Mostrar chão", in_out="INPUT", socket_type="NodeSocketBool")
    mostrar.default_value = True
    it.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")

    N = ng.nodes
    L = ng.links
    entrada = N.new("NodeGroupInput"); entrada.location = (-800, 0)
    saida = N.new("NodeGroupOutput"); saida.location = (600, 0)
    distribuir = N.new("GeometryNodeDistributePointsOnFaces"); distribuir.location = (-500, 100)
    info = N.new("GeometryNodeObjectInfo"); info.location = (-500, -200)
    info.inputs["As Instance"].default_value = True
    info.inputs["Object"].default_value = pedra
    rot = N.new("FunctionNodeRandomValue"); rot.location = (-300, -350)
    rot.data_type = "FLOAT_VECTOR"
    soquete(rot.inputs, "Max").default_value = (0.4, 0.4, 2 * math.pi)
    tam = N.new("FunctionNodeRandomValue"); tam.location = (-300, -550)
    tam.data_type = "FLOAT"
    soquete(tam.inputs, "Min").default_value = 0.6
    soquete(tam.inputs, "Max").default_value = 1.4
    mult = N.new("ShaderNodeMath"); mult.location = (-100, -500)
    mult.operation = "MULTIPLY"
    instanciar = N.new("GeometryNodeInstanceOnPoints"); instanciar.location = (100, 0)
    trocar = N.new("GeometryNodeSwitch"); trocar.location = (100, 250)
    trocar.input_type = "GEOMETRY"
    juntar = N.new("GeometryNodeJoinGeometry"); juntar.location = (350, 0)

    L.new(entrada.outputs["Geometry"], distribuir.inputs["Mesh"])
    L.new(entrada.outputs["Densidade"], distribuir.inputs["Density"])
    L.new(entrada.outputs["Semente"], distribuir.inputs["Seed"])
    L.new(distribuir.outputs["Points"], instanciar.inputs["Points"])
    L.new(info.outputs["Geometry"], instanciar.inputs["Instance"])
    L.new(soquete(rot.outputs, "Value"), instanciar.inputs["Rotation"])
    L.new(entrada.outputs["Escala"], mult.inputs[0])
    L.new(soquete(tam.outputs, "Value"), mult.inputs[1])
    L.new(mult.outputs[0], instanciar.inputs["Scale"])
    L.new(entrada.outputs["Mostrar chão"], trocar.inputs["Switch"])
    L.new(entrada.outputs["Geometry"], trocar.inputs["True"])
    L.new(trocar.outputs[0], juntar.inputs["Geometry"])
    L.new(instanciar.outputs["Instances"], juntar.inputs["Geometry"])
    L.new(juntar.outputs["Geometry"], saida.inputs["Geometry"])

    mod = chao.modifiers.new("Espalhar", "NODES")
    mod.node_group = ng
    # luz e câmera de frente, como a página
    bpy.ops.object.light_add(type="SUN", location=(3, -3, 6))
    bpy.context.active_object.name = "Sol"
    bpy.ops.object.camera_add(location=(0, -7, 3.2), rotation=(math.radians(68), 0, 0))
    bpy.context.active_object.name = "Camera"
    cena.camera = bpy.context.active_object
    bpy.context.view_layer.objects.active = chao
    chao.select_set(True)
    return chao


if __name__ == "__main__":
    criar()
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if args:
        bpy.ops.wm.save_as_mainfile(filepath=args[0])
        print("cena salva em", args[0])
