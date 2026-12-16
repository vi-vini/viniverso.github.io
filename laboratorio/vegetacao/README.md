# Laboratório de vegetação procedural

Página experimental do Viniverso para comparar geradores procedurais de árvores e outras formas ramificadas em tempo real, com a mesma luz, a mesma câmera, a mesma escala e os mesmos materiais. Ela é a base para o futuro **Viniverso Procedural Vegetation Engine** (ver [PROPOSTA-ARQUITETURA.md](PROPOSTA-ARQUITETURA.md)). Os resultados e a avaliação estão em [RELATORIO.md](RELATORIO.md).

Branch `experiment/procedural-vegetation`: nada aqui foi para a `main`.

## Como abrir

- **WebGL2 (padrão)**: `laboratorio/vegetacao/index.html`. Usa three 0.170, a mesma versão do jogo *Quatro Momentos*.
- **WebGPU**: `laboratorio/vegetacao/index.html#webgpu`. Usa three 0.187 com `WebGPURenderer` e o modo de floresta "Meshlets", que entrega as árvores ao `MeshletDrawingPipeline`, o mesmo pipeline do experimento `experimento/cena1-nanite`.
- Precisa de servidor HTTP: os geradores rodam em Web Workers de módulo. Por exemplo: `python3 -m http.server` na raiz do repositório.
- Atalho: `H` esconde os painéis.

## O que dá para fazer

| Área | Controles |
| --- | --- |
| Gerador | Viniverso (autoral), ProcThreeTree, threejs-worldgen, Fantasy Trees, EZ-Tree, SeedThree, TurboTwig, cada um com as próprias espécies |
| Cenários | Manguezal, Caatinga, Cacto colunar, Mata Atlântica, Folhosa de controle: gera a espécie equivalente em cada gerador e mostra lado a lado, mesma câmera |
| Forma | seed, altura, espessura do tronco, número e profundidade das ramificações, tortuosidade, curvatura, ângulo, distribuição e espessura dos galhos |
| Raízes e folhagem | quantidade e crescimento das raízes; densidade e distribuição das folhas |
| Motor autoral | algoritmo (colonização, L-system, Weber–Penn), malha das junções (tubos, híbrido, SDF), colar de inserção, cipós, regras do L-system editáveis |
| Malha e LOD | resolução geométrica; LOD exibido; LOD estrutural ou meshoptimizer; impostor; avaliação de LOD |
| Vista | partes isoladas (tronco, galhos, raízes, cipós, frutos, folhas), PBR, wireframe, normais, meshlets de 64 triângulos, esqueleto |
| Materiais PBR | casca triplanar ou por UV, texturas, rugosidade, relevo, translucidez, tons, cores uniformes, sombras |
| Floresta | 1 a 10.000 exemplares, sem instancing, com instancing, com instancing + LOD + impostor, ou meshlets na GPU (WebGPU); resolução de render |
| Medição | HUD (geração, transferência, triângulos, quadro p50/p95, CPU, GPU, chamadas, memória), benchmark, comparação de geradores |
| Exportar | GLB do LOD0 ou com LODs; parâmetros; medições em JSON |

Os controles valem para todos os geradores como **fatores relativos ao padrão de cada um** (1 = padrão). O que uma biblioteca não tem aparece riscado como "não mapeado".

## Estrutura

```
index.html, lab.js        página e interface
nucleo/                   renderização (não sabe nada dos geradores)
  cena.js                 renderer WebGL2 ou WebGPU, céu, chão, água, luz, câmera, enquadramento
  materiais.js            materiais PBR comuns, texturas procedurais de casca, atlas de folhas, triplanar
  especime.js             formato comum → three; LOD genérico (meshoptimizer); meshlets; esqueleto
  floresta.js             floresta com instancing, LOD por instância, impostores
  geradores.js            registro dos workers e protocolo de mensagens; cenários de comparação
  medicao.js              tempo de quadro, CPU, GPU (timer query), memória, dispositivo
gerador/                  motor autoral (JS puro, sem three), roda em Web Worker
  esqueleto.js            colonização do espaço, L-system, Weber–Penn, raios, ordens, tortuosidade
  raizes.js               superficiais, sapopemas, rizóforos, pendentes, pneumatóforos e cipós
  malha.js                cadeias, tubos com transporte paralelo, colar, folhas, montagem
  sdf.js, tabelas-mc.js   fusão volumétrica: SDF de cones arredondados + Marching Cubes
  especies.js             presets brasileiros, corais, árvore brônquica, escultura
  gerar.js, worker.js     orquestração, LODs estruturais, tradução dos controles universais
adaptadores/              código-fonte dos adaptadores das bibliotecas (empacotados em vendor/)
vendor/                   um Web Worker por biblioteca + licenças + meshoptimizer
ferramentas/              empacotar.mjs, medir-geracao.mjs, teste-navegador.py
resultados/               medições salvas (JSON)
```

## Formato comum (`viniverso.vegetacao/1`)

Todo gerador devolve o mesmo objeto, por `postMessage` com os buffers transferidos (sem cópia):

```js
{
  formato: 'viniverso.vegetacao/1', gerador, especie, nome, seed,
  lods: [ { partes: { tronco, galhos, raizes, cipos, extras, folhas }, triangulos, vertices, origem? }, ... ],
  // cada parte: { position: Float32Array, normal: Float32Array, uv: Float32Array, color: Float32Array, index: Uint32Array }
  esqueleto: { posicao, raio, pai, tipo } | null,      // só o motor autoral entrega o grafo
  texturas: { folhas: { largura, altura, rgba, srgb, flipY } } | undefined,   // quando a biblioteca gera a sua
  meta: { caixa: { mn, mx }, folha, uvFolha, algoritmo, modoMalha, agua, nota, ... },
  tempos: { total, crescimento, malha: [...], ... }, info: { ... }
}
```

O renderizador só conhece esse formato. Trocar de algoritmo é trocar de worker.

## Reconstruir os pacotes das bibliotecas

```sh
mkdir /tmp/up && cd /tmp/up
for r in AskAlice/threejs-worldgen SamG-Coder/ProcThreeTree petershk/fantasy-trees dgreenheck/ez-tree SkyeShark/SeedThree 3merillon/turbotwig; do git clone --depth 1 https://github.com/$r; done
mkdir /tmp/nm && cd /tmp/nm && npm init -y && npm i --ignore-scripts esbuild three@0.170.0 three184@npm:three@0.184.0 three187@npm:three@0.187.0 simplex-noise lil-gui
node laboratorio/vegetacao/ferramentas/empacotar.mjs /tmp/up /tmp/nm/node_modules
```

`vendor/pacotes.json` registra o commit de cada biblioteca usado no último empacotamento.

## Medir

- Geração (CPU, fora do navegador): `node laboratorio/vegetacao/ferramentas/medir-geracao.mjs 5` → `resultados/geracao.json`.
- Junções (peças, bordas, não-variedade da madeira): `node laboratorio/vegetacao/ferramentas/medir-juncoes.mjs` → `resultados/juncoes.json`.
- Matriz de pontuação a partir dos resultados: `python3 laboratorio/vegetacao/ferramentas/pontuar.py` → `resultados/pontuacao.json`.
- Render: no laboratório, *Floresta e instancing → Rodar benchmark* (1 a 10.000 exemplares em cada modo) e *Comparar geradores*; *Visualização → Avaliar LODs*. Os resultados podem ser copiados ou baixados em JSON.
- Teste de fumaça sem GPU: `python3 laboratorio/vegetacao/ferramentas/teste-navegador.py capturas basico` (Chrome headless com SwiftShader; serve para erros, capturas e contagens, não para tempo).
