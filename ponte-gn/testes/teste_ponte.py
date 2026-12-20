# SPDX-License-Identifier: GPL-3.0-or-later
"""Teste sem interface: abre a cena de teste, liga a ponte, conecta como se fosse
a página, confere as mensagens e mexe na Densidade pelo "navegador".

Uso (com o Blender como módulo Python, pacote bpy do PyPI, ou com o Blender):
    python teste_ponte.py caminho/cena-teste.blend [pasta_para_salvar_mensagens]
    blender --background --python teste_ponte.py -- caminho/cena-teste.blend
"""

import base64
import json
import os
import socket
import struct
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "addon"))

import bpy  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
ARQUIVO = args[0]
SALVAR = args[1] if len(args) > 1 else None
PORTA = 8799


class ClienteTeste:
    def __init__(self, porta):
        self.s = socket.create_connection(("127.0.0.1", porta), timeout=5)
        chave = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET / HTTP/1.1\r\nHost: localhost\r\nUpgrade: websocket\r\n"
                        f"Connection: Upgrade\r\nSec-WebSocket-Key: {chave}\r\n"
                        f"Sec-WebSocket-Version: 13\r\n\r\n").encode())
        resp = b""
        while b"\r\n\r\n" not in resp:
            resp += self.s.recv(1024)
        assert b"101" in resp.split(b"\r\n")[0], resp

    def _ler(self, n):
        d = b""
        while len(d) < n:
            b = self.s.recv(n - len(d))
            if not b:
                raise ConnectionError
            d += b
        return d

    def receber(self, espera=2.0):
        self.s.settimeout(espera)
        try:
            b0, b1 = self._ler(2)
        except socket.timeout:
            return None
        n = b1 & 0x7F
        if n == 126:
            n = struct.unpack(">H", self._ler(2))[0]
        elif n == 127:
            n = struct.unpack(">Q", self._ler(8))[0]
        return self._ler(n)

    def mandar_texto(self, texto):
        dados = texto.encode()
        mascara = os.urandom(4)
        n = len(dados)
        cab = bytes([0x81, 0x80 | n]) if n < 126 else bytes([0x81, 0x80 | 126]) + struct.pack(">H", n)
        self.s.sendall(cab + mascara + bytes(b ^ mascara[i % 4] for i, b in enumerate(dados)))


def decodificar(msg):
    n = struct.unpack("<I", msg[:4])[0]
    cab = json.loads(msg[4:4 + n])
    corpo = msg[4 + n:]
    for b in cab.get("buffers", []):
        assert b["inicio"] % 4 == 0
        assert b["inicio"] + b["n"] * 4 <= len(corpo), b
    return cab


def coletar(cliente, ponte, segundos=1.5):
    msgs = []
    fim = time.time() + segundos
    while time.time() < fim:
        ponte.processar_entrada()
        ponte.descarregar(forcar=True)
        m = cliente.receber(0.15)
        if m is not None:
            msgs.append(m)
    return msgs


def main():
    bpy.ops.wm.open_mainfile(filepath=ARQUIVO)
    import viniverso_ponte as ponte
    ponte.register()
    ponte.iniciar(PORTA)
    print("ponte aberta, Blender", bpy.app.version_string)

    c = ClienteTeste(PORTA)
    msgs = coletar(c, ponte)
    cabs = [decodificar(m) for m in msgs]
    tipos = [x["tipo"] for x in cabs]
    print("mensagens ao conectar:", tipos)
    assert tipos[0] == "ola" and "entradas" in tipos
    malha = next(x for x in cabs if x["tipo"] == "malha" and x["nome"] == "Chao")
    inst = next(x for x in cabs if x["tipo"] == "instancias" and x["pai"] == "Chao")
    total = sum(g["quantas"] for g in inst["grupos"])
    print("chão:", malha["triangulos"], "triângulos; pedras:", total, "instâncias em",
          len(inst["grupos"]), "grupo(s), protótipo enviado:", "malha" in inst["grupos"][0])
    assert total > 50
    entradas = next(x for x in cabs if x["tipo"] == "entradas")["objetos"][0]
    dens = next(e for e in entradas["entradas"] if e["nome"] == "Densidade")
    print("entradas:", [(e["nome"], e["valor"]) for e in entradas["entradas"]])
    if SALVAR:
        os.makedirs(SALVAR, exist_ok=True)
        for i, m in enumerate(msgs):
            open(os.path.join(SALVAR, f"{i:02d}.bin"), "wb").write(m)

    # o "navegador" muda a densidade
    c.mandar_texto(json.dumps({"tipo": "definir", "objeto": entradas["objeto"],
                               "modificador": entradas["modificador"], "id": dens["id"], "valor": 20.0}))
    time.sleep(0.2)
    ponte.processar_entrada()
    bpy.context.view_layer.update()  # no Blender com janela isso acontece sozinho
    msgs2 = coletar(c, ponte)
    cabs2 = [decodificar(m) for m in msgs2]
    print("depois de mudar a densidade:", [x["tipo"] for x in cabs2])
    inst2 = next(x for x in cabs2 if x["tipo"] == "instancias" and x["pai"] == "Chao")
    total2 = sum(g["quantas"] for g in inst2["grupos"])
    print("pedras agora:", total2, "| protótipo reenviado:", any("malha" in g for g in inst2["grupos"]))
    assert total2 > total * 2
    assert not any("malha" in g for g in inst2["grupos"]), "a pedra não mudou, não devia ir de novo"
    if SALVAR:
        for i, m in enumerate(msgs2):
            open(os.path.join(SALVAR, f"depois-{i:02d}.bin"), "wb").write(m)

    # mover o chão manda só a transformação
    bpy.data.objects["Chao"].location.x += 1.0
    bpy.context.view_layer.update()
    cabs3 = [decodificar(m) for m in coletar(c, ponte)]
    print("depois de mover o chão:", [x["tipo"] for x in cabs3])
    assert "transformacao" in [x["tipo"] for x in cabs3]

    caminho = os.path.join(SALVAR or "/tmp", "ponte-export.glb")
    ponte.exportar_glb(caminho)
    with open(caminho, "rb") as f:
        dados = f.read()
    n = struct.unpack("<I", dados[12:16])[0]
    gltf = json.loads(dados[20:20 + n])
    usados = gltf.get("extensionsUsed", [])
    print("glb:", len(dados), "bytes, extensões:", usados)
    assert "EXT_mesh_gpu_instancing" in usados

    ponte.unregister()
    print("OK: todos os testes passaram")


main()
