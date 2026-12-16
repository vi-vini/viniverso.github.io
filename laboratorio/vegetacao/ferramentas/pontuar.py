#!/usr/bin/env python3
"""Matriz de pontuação dos geradores (0–100), a partir dos resultados salvos em resultados/.

Pesos pedidos: fidelidade morfológica 25%, desempenho 25%, liberdade de edição 20%, integração 20%,
manutenção e licenciamento 10%. Cada critério tem uma regra explícita, abaixo. Só um componente não é medido:
AVALIACAO_VISUAL, uma nota de 0 a 100 dada olhando as capturas lado a lado. Troque esses números pela sua
avaliação e rode de novo:  python3 laboratorio/vegetacao/ferramentas/pontuar.py
"""
import json, math, os, statistics as st

LAB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = lambda n: json.load(open(os.path.join(LAB, 'resultados', n)))
NOMES = {'viniverso': 'Viniverso (autoral)', 'procthreetree': 'ProcThreeTree', 'worldgen': 'threejs-worldgen', 'fantasy': 'Fantasy Trees', 'ez-tree': 'EZ-Tree', 'seedthree': 'SeedThree', 'turbotwig': 'TurboTwig'}
IDS = list(NOMES)

# ---- dados medidos ----
render = {l['gerador']: l for l in R('bench-geradores-rtx4060ti-webgl.json')['linhas'] if l['modo'] == 'instancing'}
gpu1000 = {g: render[NOMES[g]]['rajadaGPU'] for g in IDS}                                   # ms, 1.000 árvores, RTX 4060 Ti
ger = {l['gerador']: l['msMediana'] for l in R('geracao.json')['linhas'] if l['cenario'] == 'controle'}  # ms, Node
iou = {l['gerador']: l['iou'] for l in R('lods-geradores.json') if l['nivel'] == 'LOD1' and l['origem'] == 'meshopt'}
iou['viniverso'] = next(l['iou'] for l in R('lods-ciclo3-autoral.json') if l['especie'] == 'controle' and l['nivel'] == 'LOD1')  # LOD estrutural, o padrão
jun = {}
for l in R('juncoes.json')['linhas']:
    if l['cenario'] in ('modos', 'outras') or 'erro' in l: continue
    jun.setdefault(l['gerador'], []).append(l)

# ---- dados do inventário (lidos nos repositórios e nos adaptadores) ----
CONTROLES = {'viniverso': 15, 'turbotwig': 14, 'ez-tree': 13, 'procthreetree': 13, 'seedthree': 10, 'worldgen': 9, 'fantasy': 7}  # de 15 controles universais
# equivalência por cenário (manguezal, caatinga, cacto, mata atlântica): 1 = espécie real; 0,7 = tipo genérico do bioma; 0,4 = substituto de outro bioma; 0 = nenhum
COBERTURA = {'viniverso': [1, 1, 1, 1], 'procthreetree': [1, 1, 0, 1], 'worldgen': [.7, .7, .7, .7], 'fantasy': [.4, .4, 0, .7],
             'ez-tree': [0, .4, 0, .4], 'seedthree': [0, .4, .7, .4], 'turbotwig': [0, 0, 0, .4]}
THREE_DO_SITE = {'viniverso': 40, 'worldgen': 40, 'fantasy': 40, 'ez-tree': 40, 'turbotwig': 40, 'procthreetree': 20, 'seedthree': 20}  # 40 = roda com three 0.170 ou sem three; 20 = só isolado em worker com outro three
WORKER_KB = {'viniverso': 111, 'procthreetree': 1609, 'worldgen': 323, 'fantasy': 343, 'ez-tree': 308, 'seedthree': 647, 'turbotwig': 51}
PARTES_EXATAS = {'viniverso': 5, 'fantasy': 5, 'turbotwig': 4, 'ez-tree': 3, 'procthreetree': 1, 'seedthree': 1, 'worldgen': 1}     # de 5 (tronco, galhos, raízes, cipós, folhas)
PARTES_HEUR = {'procthreetree': 3, 'seedthree': 3, 'worldgen': 3}
ESQUELETO = {'viniverso': True}
# licença permissiva 50; último commit ≤ 3 meses 30, ≤ 6 meses 20, mais 10; versão ≥ 1.0 20, 0.x 10, alfa/0.0.0/sem versão/experimental 5
MANUT = {'viniverso': (50, 30, 5), 'procthreetree': (50, 30, 20), 'worldgen': (50, 30, 5), 'fantasy': (50, 30, 10), 'ez-tree': (50, 20, 20), 'seedthree': (50, 30, 5), 'turbotwig': (50, 10, 5)}

# ---- o único componente subjetivo ----
AVALIACAO_VISUAL = {'procthreetree': 90, 'ez-tree': 80, 'fantasy': 75, 'viniverso': 70, 'seedthree': 70, 'worldgen': 60, 'turbotwig': 55}

def fidelidade(g):
    cob = 100 * sum(COBERTURA[g]) / 4
    j = jun[g]
    maior = st.median(x['maiorFracao'] for x in j)
    bordas = st.median(x['bordas'] / x['triangulos'] * 1000 for x in j)
    juncoes = 100 * (0.5 * maior + 0.5 * max(0, 1 - bordas / 200))
    return 0.4 * cob + 0.2 * juncoes + 0.4 * AVALIACAO_VISUAL[g], dict(cobertura=cob, juncoes=juncoes, visual=AVALIACAO_VISUAL[g])

def desempenho(g):
    rend = 100 * min(gpu1000.values()) / gpu1000[g]
    lod = 100 * iou[g]
    gera = 100 * max(0, min(1, (math.log10(2000) - math.log10(ger[g])) / (math.log10(2000) - math.log10(30))))
    return 0.5 * rend + 0.25 * lod + 0.25 * gera, dict(render=rend, lod=lod, geracao=gera)

def edicao(g):
    return 100 * CONTROLES[g] / 15, {}

def integracao(g):
    kb = WORKER_KB[g]
    tam = 20 if kb <= 400 else 10 if kb <= 1024 else 0
    partes = 20 * (PARTES_EXATAS[g] + 0.5 * PARTES_HEUR.get(g, 0)) / 5
    return THREE_DO_SITE[g] + tam + partes + (20 if ESQUELETO.get(g) else 0), {}

def manutencao(g):
    return sum(MANUT[g]), {}

PESOS = [('fidelidade', 0.25, fidelidade), ('desempenho', 0.25, desempenho), ('edicao', 0.20, edicao), ('integracao', 0.20, integracao), ('manutencao', 0.10, manutencao)]
linhas = []
for g in IDS:
    l = {'gerador': NOMES[g]}
    tot = 0
    for nome, p, f in PESOS:
        v, det = f(g); l[nome] = round(v, 1); tot += p * v
        for k, x in det.items(): l[f'{nome}.{k}'] = round(x, 1)
    l['total'] = round(tot, 1)
    linhas.append(l)
# sensibilidade: só os critérios que não dependem de escolhas feitas para o motor autoral (desempenho, manutenção e as partes medidas da fidelidade)
for l, g in zip(linhas, IDS):
    f = fidelidade(g)[1]
    fid_neutra = (0.2 * f['juncoes'] + 0.4 * f['visual']) / 0.6
    l['soMedido'] = round((0.25 * fid_neutra + 0.25 * desempenho(g)[0] + 0.10 * manutencao(g)[0]) / 0.60, 1)
linhas.sort(key=lambda l: -l['total'])
json.dump({'pesos': {n: p for n, p, _ in PESOS}, 'linhas': linhas}, open(os.path.join(LAB, 'resultados', 'pontuacao.json'), 'w'), ensure_ascii=False, indent=1)
cab = ['gerador', 'fidelidade', 'desempenho', 'edicao', 'integracao', 'manutencao', 'total', 'soMedido']
print('| ' + ' | '.join(cab) + ' |'); print('|' + '---|' * len(cab))
for l in linhas: print('| ' + ' | '.join(str(l[c]) for c in cab) + ' |')
print()
det = ['gerador', 'fidelidade.cobertura', 'fidelidade.juncoes', 'fidelidade.visual', 'desempenho.render', 'desempenho.lod', 'desempenho.geracao']
print('| ' + ' | '.join(det) + ' |'); print('|' + '---|' * len(det))
for l in linhas: print('| ' + ' | '.join(str(l[c]) for c in det) + ' |')
