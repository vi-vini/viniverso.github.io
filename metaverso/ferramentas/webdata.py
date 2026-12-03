# Escreve o contêiner "UnityWebData1.0" que o carregador do Unity lê (o mesmo formato do .data original).
import struct
def escrever(arquivos):
    assin = b"UnityWebData1.0\x00"
    cab = len(assin) + 4 + sum(12 + len(n.encode()) for n in arquivos)
    partes = [assin, struct.pack("<I", cab)]
    pos = cab
    for n, d in arquivos.items():
        nb = n.encode()
        partes.append(struct.pack("<III", pos, len(d), len(nb)) + nb)
        pos += len(d)
    partes += list(arquivos.values())
    return b"".join(partes)

def ler_lista(caminho):
    d = open(caminho, "rb").read(200000)
    assert d.startswith(b"UnityWebData1.0\x00")
    cab = struct.unpack_from("<I", d, 16)[0]
    i = 20; lista = []
    while i < cab:
        o, l, nl = struct.unpack_from("<III", d, i); i += 12
        lista.append((d[i:i+nl].decode(), o, l)); i += nl
    return lista
