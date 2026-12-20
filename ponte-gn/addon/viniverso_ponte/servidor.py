# SPDX-License-Identifier: GPL-3.0-or-later
"""Servidor WebSocket mínimo, só com a biblioteca padrão do Python.

Roda em threads próprias e nunca toca no bpy: o que chega dos navegadores
vai para uma fila que o add-on lê na thread principal do Blender.
"""

import base64
import hashlib
import queue
import socket
import struct
import threading

_GUID = b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
_LIMITE_FILA = 64  # mensagens pendentes por cliente antes de descartar o cliente
_PAGINAS = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/ponte-cliente.js": ("ponte-cliente.js", "text/javascript; charset=utf-8"),
}


class Cliente:
    _proximo_id = 1

    def __init__(self, sock, endereco, servidor):
        self.id = Cliente._proximo_id
        Cliente._proximo_id += 1
        self.sock = sock
        self.endereco = endereco
        self.servidor = servidor
        self.saida = queue.Queue()
        self.vivo = True

    # ---------- envio (thread própria por cliente) ----------
    def enviar(self, dados, binario=True):
        if not self.vivo:
            return
        if self.saida.qsize() > _LIMITE_FILA:
            # navegador lento demais: melhor desconectar do que travar o Blender
            self.fechar()
            return
        self.saida.put((dados, binario))

    def _laco_envio(self):
        try:
            while self.vivo:
                item = self.saida.get()
                if item is None:
                    break
                dados, binario = item
                if isinstance(dados, str):
                    dados = dados.encode("utf-8")
                op = 0xA if binario is None else (0x2 if binario else 0x1)  # None = pong
                self.sock.sendall(_quadro(op, dados))
        except OSError:
            pass
        finally:
            self.fechar()

    # ---------- recepção ----------
    def _laco_recepcao(self):
        try:
            if not self._aperto_de_mao():
                return
            self.servidor._ao_conectar(self)
            fragmentos = []
            while self.vivo:
                fin, opcode, carga = self._ler_quadro()
                if opcode == 0x8:  # close
                    break
                if opcode == 0x9:  # ping
                    self.saida.put((carga, None))
                    continue
                if opcode == 0xA:  # pong
                    continue
                fragmentos.append(carga)
                if not fin:
                    continue
                dados = b"".join(fragmentos)
                fragmentos = []
                if opcode in (0x1, 0x0):
                    self.servidor._ao_receber(self, dados.decode("utf-8", "replace"))
        except (OSError, ConnectionError, ValueError):
            pass
        finally:
            self.fechar()

    def _ler_exato(self, n):
        partes = []
        while n > 0:
            bloco = self.sock.recv(n)
            if not bloco:
                raise ConnectionError("cliente saiu")
            partes.append(bloco)
            n -= len(bloco)
        return b"".join(partes)

    def _ler_quadro(self):
        b0, b1 = self._ler_exato(2)
        fin = bool(b0 & 0x80)
        opcode = b0 & 0x0F
        mascarado = bool(b1 & 0x80)
        tamanho = b1 & 0x7F
        if tamanho == 126:
            tamanho = struct.unpack(">H", self._ler_exato(2))[0]
        elif tamanho == 127:
            tamanho = struct.unpack(">Q", self._ler_exato(8))[0]
        if tamanho > 16 * 1024 * 1024:
            raise ValueError("mensagem grande demais")
        mascara = self._ler_exato(4) if mascarado else None
        carga = self._ler_exato(tamanho)
        if mascara:
            carga = bytes(b ^ mascara[i % 4] for i, b in enumerate(carga))
        return fin, opcode, carga

    def _aperto_de_mao(self):
        dados = b""
        while b"\r\n\r\n" not in dados:
            bloco = self.sock.recv(4096)
            if not bloco:
                return False
            dados += bloco
            if len(dados) > 65536:
                return False
        cabecalho = dados.split(b"\r\n\r\n", 1)[0].decode("latin-1")
        chave = None
        for linha in cabecalho.split("\r\n")[1:]:
            if ":" in linha:
                nome, valor = linha.split(":", 1)
                if nome.strip().lower() == "sec-websocket-key":
                    chave = valor.strip().encode("ascii")
        if not chave:
            self._servir_pagina(cabecalho.split("\r\n", 1)[0])
            return False
        aceite = base64.b64encode(hashlib.sha1(chave + _GUID).digest())
        self.sock.sendall(
            b"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n"
            b"Connection: Upgrade\r\nSec-WebSocket-Accept: " + aceite + b"\r\n\r\n"
        )
        return True

    def _servir_pagina(self, linha):
        """Sem pedido de WebSocket: entrega a página three.js (só arquivos conhecidos)."""
        partes = linha.split(" ")
        caminho = partes[1].split("?", 1)[0] if len(partes) > 1 else "/"
        arquivo = _PAGINAS.get(caminho)
        pasta = self.servidor.pasta_pagina
        if arquivo is None or not pasta:
            self.sock.sendall(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
            return
        import os
        with open(os.path.join(pasta, arquivo[0]), "rb") as f:
            corpo = f.read()
        self.sock.sendall(
            b"HTTP/1.1 200 OK\r\nContent-Type: " + arquivo[1].encode() +
            b"\r\nCache-Control: no-store\r\nContent-Length: " + str(len(corpo)).encode() +
            b"\r\nConnection: close\r\n\r\n" + corpo
        )

    def fechar(self):
        if not self.vivo:
            return
        self.vivo = False
        self.saida.put(None)
        try:
            self.sock.close()
        except OSError:
            pass
        self.servidor._ao_sair(self)


def _quadro(opcode, carga):
    n = len(carga)
    if n < 126:
        cab = struct.pack(">BB", 0x80 | opcode, n)
    elif n < 65536:
        cab = struct.pack(">BBH", 0x80 | opcode, 126, n)
    else:
        cab = struct.pack(">BBQ", 0x80 | opcode, 127, n)
    return cab + carga


class Servidor:
    """Aceita conexões em 127.0.0.1 e guarda o que chega numa fila."""

    def __init__(self, porta=8765, host="127.0.0.1", pasta_pagina=None):
        self.pasta_pagina = pasta_pagina
        self.host = host
        self.porta = porta
        self.clientes = {}
        self.entrada = queue.Queue()  # (tipo, cliente_id, texto)
        self._trava = threading.Lock()
        self._sock = None
        self._rodando = False

    def iniciar(self):
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.bind((self.host, self.porta))
        s.listen(8)
        s.settimeout(0.5)
        self._sock = s
        self._rodando = True
        threading.Thread(target=self._laco_aceite, daemon=True, name="ponte-aceite").start()

    def parar(self):
        self._rodando = False
        for c in list(self.clientes.values()):
            c.fechar()
        if self._sock:
            try:
                self._sock.close()
            except OSError:
                pass
            self._sock = None

    @property
    def rodando(self):
        return self._rodando

    def _laco_aceite(self):
        while self._rodando:
            try:
                sock, endereco = self._sock.accept()
            except socket.timeout:
                continue
            except OSError:
                break
            sock.settimeout(None)
            sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
            c = Cliente(sock, endereco, self)
            threading.Thread(target=c._laco_recepcao, daemon=True).start()
            threading.Thread(target=c._laco_envio, daemon=True).start()

    # chamados pelas threads dos clientes
    def _ao_conectar(self, c):
        with self._trava:
            self.clientes[c.id] = c
        self.entrada.put(("conectou", c.id, None))

    def _ao_sair(self, c):
        with self._trava:
            self.clientes.pop(c.id, None)

    def _ao_receber(self, c, texto):
        self.entrada.put(("texto", c.id, texto))

    # chamados pela thread principal
    def enviar(self, cliente_id, dados):
        c = self.clientes.get(cliente_id)
        if c:
            c.enviar(dados)

    def transmitir(self, dados):
        with self._trava:
            clientes = list(self.clientes.values())
        for c in clientes:
            c.enviar(dados)

    def quantos(self):
        return len(self.clientes)
