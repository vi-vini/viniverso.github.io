# Gera versões dos dados do Metaverso V a partir da build original (BuildGORN.data), sem abrir a Unity.
#
#   python3 gerar.py celular  [--original BuildGORN.data] [--saida X.data] [opções]
#   python3 gerar.py pc       [...]
#
# Perfis:
#   pc       qualidade original; jogo sozinho (sem Photon), sons um pouco mais comprimidos, sem o OpenXR no boot
#   celular  tudo do pc, mais: texturas ASTC (formato nativo do iPhone) até --lado-max px, menu antigo sem peso,
#            sons mono, névoa mais densa, câmeras/árvores/capim mais curtos, qualidade Medium,
#            animações de blend shape com um quadro a cada --blend
#
# Por que "jogo sozinho": a build original entra numa sala do Photon junto com quem joga no Meta Quest 3.
# No navegador isso travava na câmera de espera quando a conexão falhava (iPhone) e, se a conexão caía
# depois (aba em segundo plano), os SceneChanger da cena tentavam trocar de cena no OnLeftRoom.
# Com StartInOfflineMode o Photon roda sem rede; a página só precisa chamar NetworkManager.OnJoinedLobby
# (SendMessage) depois que a galeria carrega, porque o NetworkManager pede JoinLobby, que não existe offline.
#
# Depois de gerar: dividir em partes de 24 MB e registrar partes/total em abertura/base.js:
#   split -b 25165824 --numeric-suffixes=1 -a 1 X.data X.data.part
import argparse, hashlib, json, os, struct, subprocess, sys, tempfile, time
import UnityPy
from PIL import Image
import webdata

ap = argparse.ArgumentParser()
ap.add_argument("perfil", choices=["pc", "celular"])
ap.add_argument("--original", default="BuildGORN.data")
ap.add_argument("--saida")
ap.add_argument("--online", action="store_true", help="mantém o multiplayer (Photon) como na build original")
ap.add_argument("--lado-max", type=int, default=1024)
ap.add_argument("--blend", type=int, default=2, help="mantém 1 de cada N quadros das animações de blend shape")
ap.add_argument("--nevoa", type=float, default=0.005)
ap.add_argument("--distancia", type=float, default=550.0)
ap.add_argument("--render", default="640x360", help="resolução em que a câmera do personagem desenha no celular (a build usa 960x540)")
ap.add_argument("--cache", default=os.path.expanduser("~/.cache/metaverso-texturas"))
a = ap.parse_args()
celular = a.perfil == "celular"
SAIDA = a.saida or ("BuildGORN-celular.data" if celular else "BuildGORN-pc.data")

ASTC = {"4x4": 48, "5x5": 49, "6x6": 50, "8x8": 51, "12x12": 53}
MENU_ESCONDIDO = {
    ("sharedassets0.assets", "MacBook Pro 16_ - 7_clean"), ("sharedassets0.assets", "MacBook Pro 16_ - 12"),
    ("sharedassets0.assets", "MacBook Pro 16_ - 6"), ("sharedassets0.assets", "MacBook Pro 16_ - 8"),
    ("sharedassets0.assets", "Avatar Selector"),
    ("globalgamemanagers.assets", "10DBackground_25"), ("globalgamemanagers.assets", "Splash Screen Unity Logo"),
}
NAO_MEXER = {"LiberationSans SDF Atlas", "Handle_Plain", "AllAxis_Outline", "Knob"}

t0 = time.time()
env = UnityPy.load(a.original)
wf = env.file
bruto = open(a.original, "rb").read()
lista = webdata.ler_lista(a.original)
relatorio = {"perfil": a.perfil, "parametros": vars(a), "mudancas": []}
def anotar(txt):
    relatorio["mudancas"].append(txt)

# ---------- Photon: jogo sozinho ----------
def photon_offline(raw):
    """ServerSettings do PUN 2.52 sem typetree: percorre os campos até StartInOfflineMode."""
    p = 12 + 4 + 12  # m_GameObject, m_Enabled, m_Script
    def string(p):
        n = struct.unpack_from("<i", raw, p)[0]
        return raw[p + 4:p + 4 + n].decode(), p + 4 + ((n + 3) & ~3)
    nome, p = string(p)
    assert nome == "PhotonServerSettings", nome
    for _ in range(5):  # AppIdRealtime, AppIdFusion, AppIdChat, AppIdVoice, AppVersion
        _, p = string(p)
    p += 4                    # UseNameServer
    regiao, p = string(p)     # FixedRegion
    _, p = string(p)          # Server
    p += 4                    # Port
    _, p = string(p)          # ProxyServer
    p += 4 * 5                # Protocol, EnableProtocolFallback, AuthMode, EnableLobbyStatistics, NetworkLogging
    _, p = string(p)          # DevRegion
    p += 4 * 3                # PunLogging, EnableSupportLogger, RunInBackground
    pos_offline = p
    n_rpc = struct.unpack_from("<i", raw, p + 4)[0]
    primeira, _ = string(p + 8)
    assert n_rpc == 10 and primeira == "ClickRpc", (n_rpc, primeira)
    novo = bytearray(raw)
    novo[pos_offline] = 1
    return bytes(novo), regiao

if not a.online:
    for obj in env.objects:
        if obj.type.name == "MonoBehaviour" and obj.assets_file.name == "resources.assets":
            raw = obj.get_raw_data()
            if b"PhotonServerSettings" in raw[:80]:
                novo, regiao = photon_offline(raw)
                obj.set_raw_data(novo)
                anotar(f"Photon: StartInOfflineMode ligado (região era '{regiao}')")

    # O teleporte para a "HighResScene" só existe na versão do Quest: a cena não está nesta build e,
    # ao sair da sala para trocar de cena, o personagem some. No navegador ele fica desligado.
    for obj in env.objects:
        if obj.type.name == "GameObject" and obj.assets_file.name == "level1":
            d = obj.read()
            if d.m_Name == "HighResTeleport" and d.m_IsActive:
                d.m_IsActive = False
                d.save()
                anotar("teleporte HighResTeleport desligado (cena só da versão VR)")

# ---------- texturas (celular) ----------
os.makedirs(a.cache, exist_ok=True)
if celular:
    antes_tex = depois_tex = 0
    for obj in env.objects:
        if obj.type.name != "Texture2D":
            continue
        d = obj.read()
        nome, arq = d.m_Name, obj.assets_file.name
        if d.m_IsReadable or nome in NAO_MEXER:
            continue
        escondida = (arq, nome) in MENU_ESCONDIDO
        if not escondida and d.m_Width * d.m_Height < 256 * 256:
            continue
        antes = d.m_StreamData.size if (d.m_StreamData and d.m_StreamData.path) else len(d.image_data or b"")
        if escondida:
            formato, mips, lado = ASTC["8x8"], 1, None  # legível na página original, que ainda mostra esse menu
        else:
            normal = "normal" in nome.lower() or "nmp" in nome.lower()
            formato = ASTC["5x5"] if normal else ASTC["6x6"]
            mips = 20 if (d.m_MipCount or 1) > 1 else 1
            lado = a.lado_max
        chave = hashlib.sha1(f"{arq}|{nome}|{d.m_Width}x{d.m_Height}|{d.m_TextureFormat}|{formato}|{mips}|{lado}".encode()).hexdigest()
        cache = os.path.join(a.cache, chave + ".json")
        if os.path.exists(cache):
            c = json.load(open(cache))
            d.m_Width, d.m_Height, d.m_MipCount = c["w"], c["h"], c["mips"]
            if d.m_MipMap is not None:
                d.m_MipMap = c["mips"] > 1
            d.image_data = open(cache[:-5] + ".bin", "rb").read()
            d.m_CompleteImageSize = len(d.image_data)
            d.m_TextureFormat = formato
            if d.m_StreamData is not None:
                d.m_StreamData.path = ""; d.m_StreamData.offset = 0; d.m_StreamData.size = 0
        else:
            img = d.image
            if lado and max(img.size) > lado:
                f = lado / max(img.size)
                img = img.resize((max(4, round(img.size[0] * f)), max(4, round(img.size[1] * f))), Image.Resampling.LANCZOS)
            d.set_image(img, target_format=formato, mipmap_count=mips)
            open(cache[:-5] + ".bin", "wb").write(d.image_data)
            json.dump({"w": d.m_Width, "h": d.m_Height, "mips": d.m_MipCount}, open(cache, "w"))
        d.save()
        antes_tex += antes; depois_tex += len(d.image_data)
    anotar(f"texturas: {antes_tex/1e6:.1f} MB -> {depois_tex/1e6:.1f} MB (ASTC, lado máx. {a.lado_max})")
    print(f"texturas ok", round(time.time() - t0), "s")

# ---------- sons ----------
recursos = {n: bytearray() for n in ("resources.resource", "sharedassets1.resource")}
originais = {n: bruto[o:o + l] for n, o, l in lista}
clipes = []
for obj in env.objects:
    if obj.type.name == "AudioClip":
        d = obj.read()
        clipes.append((os.path.basename(d.m_Resource.m_Source), d.m_Resource.m_Offset, obj, d))
clipes.sort(key=lambda c: (c[0], c[1]))
antes_som = depois_som = 0
with tempfile.TemporaryDirectory() as tmp:
    for fonte, desloc, obj, d in clipes:
        dados = originais[fonte][desloc:desloc + d.m_Resource.m_Size]
        ent, sai = os.path.join(tmp, "e.m4a"), os.path.join(tmp, "s.m4a")
        open(ent, "wb").write(dados)
        if celular:
            canais, taxa, bits = 1, 32000, ("40k" if d.m_Length > 40 else "48k")
        else:
            canais, taxa, bits = 2, 44100, "96k"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-ac", str(canais), "-ar", str(taxa), "-c:a", "aac", "-b:a", bits,
                        "-movflags", "+faststart", "-f", "mp4", "-brand", "mp42", sai], check=True)
        novo = open(sai, "rb").read()
        if len(novo) >= len(dados):
            novo = dados  # não piora o que já era pequeno
            canais, taxa = d.m_Channels, d.m_Frequency
        buf = recursos[fonte]
        while len(buf) % 32:
            buf.append(0)
        d.m_Resource.m_Offset = len(buf)
        d.m_Resource.m_Size = len(novo)
        d.m_Channels, d.m_Frequency = canais, taxa
        buf += novo
        d.save()
        antes_som += len(dados); depois_som += len(novo)
anotar(f"sons: {antes_som/1e6:.1f} MB -> {depois_som/1e6:.1f} MB")

# ---------- névoa, câmeras, terreno, qualidade (celular) ----------
def lente_cinemachine(raw):
    for i in range(0, len(raw) - 16, 4):
        fov, orto, perto, longe = struct.unpack_from("<4f", raw, i)
        if 1 <= fov <= 179 and 0 < orto < 1e4 and 0.001 <= perto <= 10 and perto + 1 <= longe <= 1e5:
            return i + 12
    return None

if celular:
    for obj in env.objects:
        t, arq = obj.type.name, obj.assets_file.name
        if t == "RenderSettings" and arq == "level1":
            d = obj.read()
            anotar(f"névoa: {d.m_FogDensity:.4f} -> {a.nevoa}")
            d.m_Fog = True; d.m_FogDensity = a.nevoa; d.save()
        elif t == "Camera" and arq in ("level1", "resources.assets"):
            d = obj.read()
            if d.far_clip_plane > a.distancia:
                d.far_clip_plane = a.distancia; d.save()
        elif t == "MonoBehaviour" and arq == "level1":
            try:
                if obj.read(check_read=False).m_Script.read().m_ClassName != "CinemachineCamera":
                    continue
            except Exception:
                continue
            raw = bytearray(obj.get_raw_data())
            p = lente_cinemachine(raw)
            if p is not None and struct.unpack_from("<f", raw, p)[0] > a.distancia:
                struct.pack_into("<f", raw, p, a.distancia); obj.set_raw_data(bytes(raw))
        elif t == "Terrain" and arq == "level1":
            d = obj.read()
            d.m_TreeDistance = min(d.m_TreeDistance, max(150.0, a.distancia * 0.73))
            d.m_DetailObjectDistance = min(d.m_DetailObjectDistance, 45.0)
            d.m_DetailObjectDensity = min(d.m_DetailObjectDensity, 0.6)
            d.m_HeightmapPixelError = max(d.m_HeightmapPixelError, 8.0)
            d.save()
        elif t == "QualitySettings":
            d = obj.read(); d.m_CurrentQuality = 2; d.save()
    anotar(f"câmeras até {a.distancia} m; árvores até {max(150.0, a.distancia*0.73):.0f} m; capim 45 m a 60%; qualidade Medium")

# ---------- câmera do personagem (celular) ----------
# O personagem desenha o jogo numa RenderTexture de 960x540 (o visual de baixa resolução é de propósito)
# e a mostra esticada na tela. No celular, menos pixels nessa textura é o maior ganho de quadros por segundo.
if celular and a.render:
    rw, rh = (int(x) for x in a.render.lower().split("x"))
    trocados = 0
    for obj in env.objects:
        if obj.type.name != "MonoBehaviour" or obj.assets_file.name != "resources.assets":
            continue
        raw = obj.get_raw_data()
        if len(raw) != 112 or raw[-8:] != struct.pack("<ii", 960, 540):
            continue
        try:
            if obj.read(check_read=False).m_Script.read().m_ClassName != "PlayerController":
                continue
        except Exception:
            continue
        obj.set_raw_data(raw[:-8] + struct.pack("<ii", rw, rh))
        trocados += 1
    anotar(f"câmera dos personagens: 960x540 -> {rw}x{rh} ({trocados} personagens)")

# ---------- blend shapes (celular) ----------
if celular and a.blend > 1:
    antes_bs = depois_bs = 0
    for obj in env.objects:
        if obj.type.name != "Mesh" or obj.assets_file.name != "sharedassets1.assets":
            continue
        d = obj.read()
        sh = d.m_Shapes
        if len(sh.shapes) < 100 or len(sh.vertices) < 200000:
            continue  # só as 4 esculturas pesadas (mangue e asa); as leves seguem com todos os quadros
        antes_bs += len(sh.vertices)
        novos, base = [], None
        for i, forma in enumerate(sh.shapes):
            if i % a.blend:
                forma.firstVertex, forma.vertexCount = base.firstVertex, base.vertexCount
            else:
                ini = len(novos)
                novos.extend(sh.vertices[forma.firstVertex:forma.firstVertex + forma.vertexCount])
                forma.firstVertex = ini
                base = forma
        sh.vertices = novos
        depois_bs += len(novos)
        d.save()
    anotar(f"blend shapes: 1 quadro a cada {a.blend}: {antes_bs*40/1e6:.0f} MB -> {depois_bs*40/1e6:.0f} MB")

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
relatorio["tamanho"] = len(dados)
relatorio["segundos"] = round(time.time() - t0)
json.dump(relatorio, open(SAIDA + ".json", "w"), ensure_ascii=False, indent=1)
print("pronto:", SAIDA, f"{len(dados)/1e6:.1f} MB", relatorio["mudancas"], relatorio["segundos"], "s")
