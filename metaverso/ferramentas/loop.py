# Loop de aperfeiçoamento do Metaverso V no celular.
#
# Cada volta: gera uma versão dos dados com um conjunto de parâmetros (gerar.py), publica num servidor
# local como "BuildGORN-teste.data", joga a página do começo ao fim num iPhone simulado (medir.mjs) e
# guarda o resultado em historico.json. No fim, compara as voltas: a melhor é a que entra na galeria com o
# menor pico de memória, desempatando por tamanho de download e quadros por segundo.
#
#   python3 loop.py --original ../Build-original/BuildGORN.data --site http://127.0.0.1:3010 \
#                   --raiz-site /caminho/do/site [--experimentos experimentos.json] [--node-args "..."]
#
# experimentos.json: lista de {"nome": ..., "args": ["--lado-max", "768", ...]} (opções do gerar.py celular).
# Sem ele, roda as três voltas padrão abaixo. Para continuar o loop, acrescente experimentos a partir do
# que o histórico mostrar (ex.: se a memória caiu pouco ao reduzir texturas, o peso está nos blend shapes).
import argparse, glob, json, os, shlex, subprocess, sys, time

AQUI = os.path.dirname(os.path.abspath(__file__))
PADRAO = [
    {"nome": "atual", "args": []},
    {"nome": "mais-leve", "args": ["--lado-max", "768", "--blend", "3", "--render", "512x288"]},
    {"nome": "mais-bonito", "args": ["--blend", "1", "--render", "768x432"]},
]

ap = argparse.ArgumentParser()
ap.add_argument("--original", required=True)
ap.add_argument("--site", default="http://127.0.0.1:3010")
ap.add_argument("--raiz-site", required=True, help="pasta servida em --site (a raiz do repositório)")
ap.add_argument("--experimentos")
ap.add_argument("--node-args", default="", help="opções extras para medir.mjs (--chromium, --three-local, --fontes)")
ap.add_argument("--medir", default=os.path.join(AQUI, "medir.mjs"))
a = ap.parse_args()

experimentos = json.load(open(a.experimentos)) if a.experimentos else PADRAO
build = os.path.join(a.raiz_site, "metaverso", "Build")
historico_arq = os.path.join(AQUI, "historico.json")
historico = json.load(open(historico_arq)) if os.path.exists(historico_arq) else []

for exp in experimentos:
    nome = exp["nome"]
    print(f"\n=== volta: {nome} {exp['args']}", flush=True)
    saida = f"/tmp/BuildGORN-teste-{nome}.data"
    t = time.time()
    subprocess.run([sys.executable, os.path.join(AQUI, "gerar.py"), "celular", "--original", a.original, "--saida", saida] + exp["args"], check=True, cwd=AQUI)
    geracao = json.load(open(saida + ".json"))
    for f in glob.glob(os.path.join(build, "BuildGORN-teste.data.part*")):
        os.remove(f)
    subprocess.run(["split", "-b", "25165824", "--numeric-suffixes=1", "-a", "1", saida, os.path.join(build, "BuildGORN-teste.data.part")], check=True)
    partes = len(glob.glob(os.path.join(build, "BuildGORN-teste.data.part*")))
    total = os.path.getsize(saida)
    url = f"{a.site}/metaverso/novo.html?dados=teste&partes={partes}&total={total}"
    cmd = ["node", a.medir, "--url", url, "--rotulo", "loop-" + nome, "--celular", "--paisagem"] + shlex.split(a.node_args)
    r = subprocess.run(cmd, capture_output=True, text=True)
    try:
        medida = json.load(open(f"/tmp/medida-loop-{nome}.json"))
    except Exception:
        print(r.stdout[-2000:], r.stderr[-2000:]); continue
    galeria = medida["picos"].get("galeria", {})
    volta = {
        "nome": nome, "quando": medida["quando"], "args": exp["args"], "mudancas": geracao["mudancas"],
        "download_MB": round(total / 1048576, 1),
        "entrou_na_sala": medida["naSala"],
        "segundos_ate_galeria": round(medida["marcos"].get("galeria_visivel", 0) - medida["marcos"].get("jogar", 0), 1),
        "pico_renderer_MB": round(galeria.get("picoRendMB", 0)),
        "heap_unity_MB": round(galeria.get("heapUnityMB", 0)),
        "gpu_MB": round(galeria.get("gpuMB", 0)),
        "audio_decodificado_MB": round((medida.get("audioDecodificado") or {}).get("mb", 0)),
        "fps_pagina": medida["fpsPagina"],
        "erros": medida["avisos"].get("error", 0),
    }
    historico.append(volta)
    json.dump(historico, open(historico_arq, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(volta, ensure_ascii=False), flush=True)

for f in glob.glob(os.path.join(build, "BuildGORN-teste.data.part*")):
    os.remove(f)

validas = [v for v in historico if v["entrou_na_sala"]]
validas.sort(key=lambda v: (v["pico_renderer_MB"], v["download_MB"], -v["fps_pagina"]))
print("\nranking (menor pico de memória primeiro):")
for v in validas:
    print(f"  {v['nome']:14s} pico {v['pico_renderer_MB']} MB · heap {v['heap_unity_MB']} MB · download {v['download_MB']} MB · {v['fps_pagina']} q/s · galeria em {v['segundos_ate_galeria']} s")
