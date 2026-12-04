# Gera a versão leve dos dados do Metaverso V para celular, a partir da build original (BuildGORN.data),
# sem abrir a Unity. O que muda:
#   - texturas: DXT/RGB do computador viram ASTC (o formato que o iPhone lê direto, sem descomprimir),
#     reduzidas para no máximo 1024 px; as telas do menu antigo, que a abertura nova esconde, ficam mínimas
#   - sons: AAC mono 32 kHz e menos bitrate (o mesmo que a página já usa no celular ao decodificar)
#   - névoa mais densa na galeria e câmeras desenhando só até onde a névoa deixa ver
#   - terreno: árvores e capim até uma distância menor; qualidade "Medium" (sem reflexo em tempo real)
#   - animações de esculturas feitas com centenas de blend shapes: um quadro a cada dois (metade da memória)
#   - boot.config sem a pré-carga do OpenXR (só gerava erro no navegador)
# uso: python3 celular.py [saida.data] [BuildGORN.data original, sem as partes]
# depois: split -b 25165824 --numeric-suffixes=1 -a 1 BuildGORN-celular.data BuildGORN-celular.data.part
# e atualizar partes/total de "BuildGORN-celular.data" em abertura/base.js
import io, os, struct, subprocess, sys, tempfile, time
import UnityPy
from PIL import Image
import webdata

ORIGINAL = sys.argv[2] if len(sys.argv) > 2 else "BuildGORN.data"
SAIDA = sys.argv[1] if len(sys.argv) > 1 else "BuildGORN-celular.data"

NEVOA_DENSIDADE = 0.005   # exponencial; antes 0.001
DISTANCIA_CAMERA = 550.0  # metros; a essa distância a névoa já cobre ~94%
LADO_MAX = 1024
ASTC = {"4x4": 48, "5x5": 49, "6x6": 50, "8x8": 51, "12x12": 53}
MENU_ESCONDIDO = {
    ("sharedassets0.assets", "MacBook Pro 16_ - 7_clean"), ("sharedassets0.assets", "MacBook Pro 16_ - 12"),
    ("sharedassets0.assets", "MacBook Pro 16_ - 6"), ("sharedassets0.assets", "MacBook Pro 16_ - 8"),
    ("sharedassets0.assets", "Avatar Selector"),
    ("globalgamemanagers.assets", "10DBackground_25"), ("globalgamemanagers.assets", "Splash Screen Unity Logo"),
}
NAO_MEXER = {"LiberationSans SDF Atlas"}  # atlas de fonte SDF precisa de precisão

t0 = time.time()
env = UnityPy.load(ORIGINAL)
wf = env.file
bruto = open(ORIGINAL, "rb").read()
lista = webdata.ler_lista(ORIGINAL)
relatorio = []

# ---------- texturas ----------
antes_tex = depois_tex = 0
for obj in env.objects:
    if obj.type.name != "Texture2D":
        continue
    d = obj.read()
    nome, arq = d.m_Name, obj.assets_file.name
    if d.m_IsReadable or nome in NAO_MEXER:
        continue  # scripts ou o terreno podem ler os pixels dessas
    escondida = (arq, nome) in MENU_ESCONDIDO
    if not escondida and d.m_Width * d.m_Height < 256 * 256:
        continue
    sprite_pequeno = nome in {"Handle_Plain", "AllAxis_Outline", "Knob"}
    if sprite_pequeno:
        continue
    antes = len(d.image_data) if d.image_data is not None else 0
    if d.m_StreamData and d.m_StreamData.path:
        antes = d.m_StreamData.size
    img = d.image
    if escondida:
        formato, mips = ASTC["12x12"], 1
    else:
        w, h = img.size
        if max(w, h) > LADO_MAX:
            f = LADO_MAX / max(w, h)
            img = img.resize((max(4, round(w * f)), max(4, round(h * f))), Image.Resampling.LANCZOS)
        normal = "normal" in nome.lower() or "nmp" in nome.lower()
        formato = ASTC["5x5"] if normal else ASTC["6x6"]
        mips = 20 if (d.m_MipCount or 1) > 1 else 1
    d.set_image(img, target_format=formato, mipmap_count=mips)
    d.save()
    antes_tex += antes; depois_tex += len(d.image_data)
    relatorio.append(f"textura {arq}:{nome} {antes/1e6:.2f} MB -> {len(d.image_data)/1e6:.2f} MB ({d.m_Width}x{d.m_Height}, ASTC, mips {d.m_MipCount})")
print(f"texturas: {antes_tex/1e6:.1f} MB -> {depois_tex/1e6:.1f} MB", round(time.time() - t0), "s")

# ---------- sons ----------
recursos = {n: bytearray() for n in ("resources.resource", "sharedassets1.resource")}
originais = {n: bruto[o:o + l] for n, o, l in lista}
clipes = []
for obj in env.objects:
    if obj.type.name == "AudioClip":
        d = obj.read()
        fonte = os.path.basename(d.m_Resource.m_Source)
        clipes.append((fonte, d.m_Resource.m_Offset, obj, d))
clipes.sort(key=lambda c: (c[0], c[1]))
antes_som = depois_som = 0
with tempfile.TemporaryDirectory() as tmp:
    for fonte, desloc, obj, d in clipes:
        dados = originais[fonte][desloc:desloc + d.m_Resource.m_Size]
        ent, sai = os.path.join(tmp, "e.m4a"), os.path.join(tmp, "s.m4a")
        open(ent, "wb").write(dados)
        taxa = "40k" if d.m_Length > 40 else "48k"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-ac", "1", "-ar", "32000", "-c:a", "aac", "-b:a", taxa,
                        "-movflags", "+faststart", "-f", "mp4", "-brand", "mp42", sai], check=True)
        novo = open(sai, "rb").read()
        buf = recursos[fonte]
        while len(buf) % 32:
            buf.append(0)
        d.m_Resource.m_Offset = len(buf)
        d.m_Resource.m_Size = len(novo)
        d.m_Channels = 1
        d.m_Frequency = 32000
        buf += novo
        d.save()
        antes_som += len(dados); depois_som += len(novo)
        relatorio.append(f"som {d.m_Name}: {len(dados)/1e6:.2f} MB -> {len(novo)/1e6:.2f} MB")
print(f"sons: {antes_som/1e6:.1f} MB -> {depois_som/1e6:.1f} MB")

# ---------- névoa, câmeras, terreno, qualidade ----------
def lente_cinemachine(raw):
    """Acha FieldOfView, OrthographicSize, NearClipPlane, FarClipPlane seguidos nos bytes da CinemachineCamera."""
    for i in range(0, len(raw) - 16, 4):
        fov, orto, perto, longe = struct.unpack_from("<4f", raw, i)
        if 1 <= fov <= 179 and 0 < orto < 1e4 and 0.001 <= perto <= 10 and perto + 1 <= longe <= 1e5:
            return i + 12
    return None

for obj in env.objects:
    t, arq = obj.type.name, obj.assets_file.name
    if t == "RenderSettings" and arq == "level1":
        d = obj.read()
        relatorio.append(f"névoa: {d.m_FogDensity} -> {NEVOA_DENSIDADE} (modo {d.m_FogMode})")
        d.m_Fog = True
        d.m_FogDensity = NEVOA_DENSIDADE
        d.save()
    elif t == "Camera" and arq in ("level1", "resources.assets"):
        d = obj.read()
        if d.far_clip_plane > DISTANCIA_CAMERA:
            d.far_clip_plane = DISTANCIA_CAMERA
            d.save()
    elif t == "MonoBehaviour" and arq == "level1":
        try:
            nome_script = obj.read(check_read=False).m_Script.read().m_ClassName
        except Exception:
            continue
        if nome_script != "CinemachineCamera":
            continue
        raw = bytearray(obj.get_raw_data())
        p = lente_cinemachine(raw)
        if p is not None and struct.unpack_from("<f", raw, p)[0] > DISTANCIA_CAMERA:
            struct.pack_into("<f", raw, p, DISTANCIA_CAMERA)
            obj.set_raw_data(bytes(raw))
    elif t == "Terrain" and arq == "level1":
        d = obj.read()
        d.m_TreeDistance = min(d.m_TreeDistance, 400.0)
        d.m_DetailObjectDistance = min(d.m_DetailObjectDistance, 45.0)
        d.m_DetailObjectDensity = min(d.m_DetailObjectDensity, 0.6)
        d.m_HeightmapPixelError = max(d.m_HeightmapPixelError, 8.0)
        d.save()
    elif t == "QualitySettings":
        d = obj.read()
        relatorio.append(f"qualidade: nível {d.m_CurrentQuality} -> 2 (Medium)")
        d.m_CurrentQuality = 2
        d.save()

# ---------- blend shapes: um quadro a cada dois ----------
antes_bs = depois_bs = 0
for obj in env.objects:
    if obj.type.name != "Mesh" or obj.assets_file.name != "sharedassets1.assets":
        continue
    d = obj.read()
    sh = d.m_Shapes
    if len(sh.shapes) < 100:
        continue
    antes_bs += len(sh.vertices)
    novos_vertices, novas = [], []
    for i, forma in enumerate(sh.shapes):
        if i % 2 == 1:  # repete o quadro anterior: mesma faixa de vértices
            ant = novas[-1]
            forma.firstVertex, forma.vertexCount = ant.firstVertex, ant.vertexCount
        else:
            ini = len(novos_vertices)
            novos_vertices.extend(sh.vertices[forma.firstVertex:forma.firstVertex + forma.vertexCount])
            forma.firstVertex = ini
        novas.append(forma)
    sh.vertices = novos_vertices
    sh.shapes = novas
    depois_bs += len(novos_vertices)
    d.save()
    relatorio.append(f"blend shapes {d.m_Name}: {len(sh.shapes)} quadros, vértices de forma {antes_bs} -> {depois_bs} (acumulado)")
print(f"blend shapes: {antes_bs} -> {depois_bs} vértices de forma (~{(antes_bs-depois_bs)*40/1e6:.0f} MB a menos)")

# ---------- monta o .data ----------
arquivos = {}
for n, o, l in lista:
    if n == "data.unity3d":
        arquivos[n] = wf.files[n].save(packer="lz4")
    elif n in recursos:
        arquivos[n] = bytes(recursos[n])
    elif n == "boot.config":
        linhas = [x for x in bruto[o:o + l].decode().split("\n") if not x.startswith("xrsdk-pre-init-library")]
        arquivos[n] = "\n".join(linhas).encode()
    else:
        arquivos[n] = bruto[o:o + l]
dados = webdata.escrever(arquivos)
open(SAIDA, "wb").write(dados)
open(SAIDA + ".relatorio.txt", "w").write("\n".join(relatorio) + "\n")
print("pronto:", SAIDA, f"{len(dados)/1e6:.1f} MB (original {len(bruto)/1e6:.1f} MB)", {n: len(v) for n, v in arquivos.items()}, round(time.time() - t0), "s")
