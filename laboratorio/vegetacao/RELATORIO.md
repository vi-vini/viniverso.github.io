# Relatório: vegetação procedural no Viniverso

Branch `experiment/procedural-vegetation`. Nada foi para a `main`. Laboratório: `laboratorio/vegetacao/` (ver [README.md](README.md)); proposta de arquitetura: [PROPOSTA-ARQUITETURA.md](PROPOSTA-ARQUITETURA.md). Todos os números abaixo estão nos JSON de `resultados/`, com o método de cada um.

## 1. Resumo

- Os seis repositórios existem, têm licença permissiva (cinco MIT, um Apache-2.0) e **rodam** no laboratório, cada um num Web Worker próprio, entregando o mesmo formato. Nenhum deles foi importado no código do jogo.
- O **motor autoral** (colonização do espaço, L-system, Weber–Penn simplificado, tubos com transporte paralelo, fusão por SDF + Marching Cubes) gera as cinco cenas de comparação, os biomas pedidos (manguezal, Caatinga, Mata Atlântica) e as estruturas não-árvore (coral, árvore brônquica, escultura).
- Na **GPU real** (RTX 4060 Ti, WebGL2), 10.000 mangues de 46 mil triângulos cabem em **~4,5 ms por quadro** com instancing + LOD + impostor (2,4 ms de GPU); sem LOD, as mesmas 10.000 árvores levam ~118 ms.
- No **WebGPU**, o `MeshletDrawingPipeline` recusava sem aviso todos os materiais da vegetação; corrigido, ele desenha 10.000 mangues em **5,8 ms**, com geometria cheia em toda distância, contra 58 ms do instancing simples. O LOD + impostor do WebGL2 continua o mais rápido (4,5 ms) e é o único que roda no celular (seção 6.3).
- **Pontuação**: o motor autoral fica em primeiro (89), mas metade da vantagem vem de critérios que favorecem quem foi desenhado para o laboratório. Contando só o que foi medido, o **EZ-Tree fica à frente** (82 contra 76). Seção 9.
- **Não medido**: celular real (só emulação), e a validação botânica dos presets.

## 2. Onde cada coisa foi medida

| Sigla | Ambiente | Serve para | Não serve para |
| --- | --- | --- | --- |
| **N** | Node 22, Intel Xeon 2,1 GHz, 2 núcleos (máquina de trabalho na nuvem) | tempo de geração, contagens, junções | tempo de render |
| **S** | Chrome headless com SwiftShader (GPU emulada por software), mesma máquina | erros, capturas, contagens, IoU dos LODs (comparação de pixels) | FPS e tempos de GPU: **não valem** |
| **R** | PC do laboratório: Chrome 159, NVIDIA RTX 4060 Ti (D3D11 no WebGL2, WebGPU), 28 núcleos lógicos, 32 GB, tela 1920×1080, dpr 1, canvas 1920×889 | tempos de render reais | celular |
| **M** | emulação de iPhone (390×844, dpr 3) no ambiente S, sem `EXT_color_buffer_float` e sem timer query | ver se carrega e se as quedas de qualidade funcionam | desempenho de celular |

Estimativas (não medições): `memGeoMB` é a soma do tamanho dos buffers enviados à GPU, não a memória que o driver reporta; o navegador não expõe essa. Todo o resto é medido.

**Por que "rajada"**: no PC do laboratório o Chrome limitou o `requestAnimationFrame` a ~1 Hz durante boa parte das medições (janela encoberta enquanto o acesso remoto esperava), o que invalida FPS por rAF. O laboratório mede então uma rajada de 40 quadros desenhados em sequência, cada um forçado a terminar (`readPixels` de 1 pixel no WebGL2; `queue.onSubmittedWorkDone()` no WebGPU), com órbita de câmera. Os tempos de GPU vêm de `EXT_disjoint_timer_query_webgl2`. O FPS por rAF continua no JSON, marcado quando inválido. O p50 de rAF, quando válido, fica preso a 16,7 ms (vsync de 60 Hz).

## 3. Inventário das bibliotecas (conferido nos clones)

| Repositório | Licença | Último commit | Versão | three | Dependências | O que faz de verdade | Como entrou |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [SamG-Coder/ProcThreeTree](https://github.com/SamG-Coder/ProcThreeTree) | MIT | 2026-12-16 `5cf723f` | 2.16.3 | ^0.187 | — | regras de crescimento, catálogo de 1.457 plantas (inclui espécies de biomas brasileiros), gera texturas de folha sem GPU (`generateMaps`) | worker com three 0.187 próprio (1,6 MB) |
| [AskAlice/threejs-worldgen](https://github.com/AskAlice/threejs-worldgen) | Apache-2.0 (sem arquivo NOTICE) | 2026-12-14 `625146f` | monorepo sem versão | ^0.186.1 | — | gerador de mundo; o módulo de árvores tem tipos por bioma (mangrove, thornShrub, cactus, jungleEmergent, oak…), baixo polígono | worker com three 0.170 (323 KB) |
| [petershk/fantasy-trees](https://github.com/petershk/fantasy-trees) | MIT | 2026-10-11 `da690f5` | 0.2.0 | ^0.170 | simplex-noise, lil-gui | árvores estilizadas; base fundida por SDF + tubos; oak, cypress, bonsai, strangler… | worker com three 0.170 (343 KB) |
| [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) | MIT | 2026-07-16 `dcf309b` | 1.1.0 | ^0.167 | — | árvores genéricas por parâmetros (≈40), tubos por galho | worker com three 0.170 (308 KB). Os PNG de folha do repositório são ponteiros Git LFS (não vêm no clone); as texturas de casca são CC0 (ambientCG) |
| [SkyeShark/SeedThree](https://github.com/SkyeShark/SeedThree) | MIT | 2026-12-02 `0b23e30` | 0.1.0-alpha | ^0.184 | — | 38 espécies (sem brasileiras), API sem interface (headless) | worker com three 0.184 (647 KB); a folhagem instanciada é assada em malha |
| [3merillon/turbotwig](https://github.com/3merillon/turbotwig) | MIT | 2026-04-06 `4412430` | 0.0.0 | não usa | manifold-3d ^3.4.1 | L-system em TypeScript com renderizador WebGL2 próprio; solda das junções por CSG (manifold) | só a geração (51 KB), sem o renderizador; **a solda CSG não foi usada** (exige o WASM do manifold) |

Separação das partes (tronco, galhos, raízes, cipós, folhas): exata no motor autoral e no Fantasy; exata no TurboTwig e no EZ-Tree para as partes que eles têm; **heurística** (`adaptadores/classificar.js`, por altura e espessura) no ProcThreeTree, SeedThree e worldgen, que entregam a madeira numa malha só.

## 4. Geração (ambiente N)

5 seeds por linha; altura igual em cada cenário. O tempo do motor autoral **inclui os 3 LODs estruturais**; os outros geram só o LOD0 (os LODs deles são feitos depois pelo meshoptimizer, 22–173 ms a mais). Fonte: `resultados/geracao.json`.

| Cenário | Gerador | Espécie | ms (mediana) | ms (p95) | triângulos LOD0 | MB |
|---|---|---|---:|---:|---:|---:|
| manguezal | Viniverso | mangue-vermelho | 143 | 186 | 45.153 | 2,57 |
| manguezal | ProcThreeTree | Red Mangrove | 505 | 677 | 121.218 | 7,37 |
| manguezal | threejs-worldgen | mangrove | 43 | 73 | 9.458 | 0,43 |
| manguezal | Fantasy Trees | cypress | 492 | 638 | 108.304 | 4,48 |
| caatinga | Viniverso | jurema-preta | 125 | 283 | 48.388 | 2,61 |
| caatinga | ProcThreeTree | Mimosa tenuiflora | 468 | 626 | 84.334 | 5,76 |
| caatinga | threejs-worldgen | thornShrub | 14 | 23 | 2.344 | 0,11 |
| caatinga | Fantasy Trees | bonsai | 97 | 168 | 16.696 | 0,64 |
| caatinga | EZ-Tree | Bush 1 | 26 | 89 | 13.872 | 0,84 |
| caatinga | SeedThree | creosote | 75 | 179 | 10.388 | 0,65 |
| cacto | Viniverso | mandacaru | 14 | 32 | 13.651 | 0,96 |
| cacto | threejs-worldgen | cactus | 6 | 8 | 2.560 | 0,09 |
| cacto | SeedThree | saguaro | 64 | 116 | 20.080 | 1,05 |
| mata-atlântica | Viniverso | jequitibá-rosa | 220 | 304 | 39.667 | 2,35 |
| mata-atlântica | ProcThreeTree | Cariniana legalis | 435 | 456 | 101.236 | 5,89 |
| mata-atlântica | threejs-worldgen | jungleEmergent | 45 | 87 | 27.842 | 1,18 |
| mata-atlântica | Fantasy Trees | strangler | 203 | 228 | 43.884 | 1,50 |
| mata-atlântica | EZ-Tree | Ash Large | 34 | 72 | 21.512 | 1,43 |
| mata-atlântica | SeedThree | tulipPoplar | 128 | 197 | 52.884 | 3,63 |
| mata-atlântica | TurboTwig | broadleaf | 868 | 1010 | 73.475 | 3,52 |
| controle | Viniverso | controle | 75 | 95 | 34.499 | 2,00 |
| controle | ProcThreeTree | English Oak | 727 | 800 | 216.060 | 14,01 |
| controle | threejs-worldgen | oak | 58 | 137 | 43.032 | 2,19 |
| controle | Fantasy Trees | oak | 252 | 345 | 64.406 | 2,36 |
| controle | EZ-Tree | Oak Large | 35 | 38 | 22.566 | 1,52 |
| controle | SeedThree | whiteOak | 79 | 140 | 50.924 | 3,43 |
| controle | TurboTwig | broadleaf | 777 | 924 | 73.475 | 3,52 |

Quem não tem espécie equivalente num cenário não aparece nele (por exemplo, nenhum cacto no ProcThreeTree, no Fantasy, no EZ-Tree e no TurboTwig).

**Carga dos workers** (importar o módulo, ambiente N): Viniverso 13 ms (3,4 KB de entrada, 111 KB no total em módulos separados), ProcThreeTree 214 ms (1,6 MB), SeedThree 90 ms (647 KB), worldgen 19 ms, Fantasy 20 ms, EZ-Tree 16 ms, TurboTwig 4 ms (51 KB). No navegador real (ambiente R, servido por raw.githack.com) a carga foi de 0,46 a 2,5 s; o motor autoral foi o mais lento (2,2–2,5 s) porque baixa 9 módulos em cascata. Para produção ele precisa ser empacotado num arquivo só.

## 5. LODs: quanto da silhueta sobra (ambiente S)

Método: render da árvore isolada a 720 px, LOD0 contra o nível na distância em que ele entra (2,5, 6 e 14 alturas), comparando a máscara de pixels do objeto: **IoU** = interseção ÷ união (1 = idêntico). É independente da GPU. Folhosa de controle, H = 10 m. Fontes: `resultados/lods-geradores.json`, `resultados/lods-ciclo3-autoral.json`.

| Gerador | Origem | LOD1 % tri | LOD1 IoU | LOD2 % tri | LOD2 IoU | impostor IoU |
|---|---|---:|---:|---:|---:|---:|
| TurboTwig | meshopt | 33,2 | **0,907** | 8,4 | 0,844 | 0,832 |
| EZ-Tree | meshopt | 39,3 | 0,890 | 9,4 | 0,796 | **0,869** |
| ProcThreeTree | meshopt | 44,0 | 0,884 | 10,1 | **0,866** | 0,798 |
| SeedThree | meshopt | 39,5 | 0,862 | 9,2 | 0,769 | 0,672 |
| threejs-worldgen | meshopt | 39,9 | 0,847 | 9,4 | 0,762 | 0,750 |
| Fantasy Trees | meshopt | 30,1 | 0,799 | 8,0 | 0,664 | 0,721 |
| Viniverso | meshopt | 32,9 | 0,752 | 7,9 | 0,634 | 0,566 |
| Viniverso | estrutural, ciclo 1 | 25,3 | 0,616 | 5,6 | 0,572 | 0,566 |
| Viniverso | estrutural, ciclo 3 | **15,0** | 0,673 | 6,6 | 0,604 | 0,553 |

Ciclo 3 do autoral em outras espécies: mangue-vermelho 15,7% / 0,673 e 6,8% / 0,610; jequitibá-rosa 25,1% / 0,726 e 6,1% / 0,650.

Leitura: o LOD estrutural do motor autoral gasta **menos da metade dos triângulos** do meshopt dos outros, mas perde mais silhueta. A copa autoral é mais aberta (cartões de folha esparsos), e numa copa aberta cada cartão retirado muda a máscara; por isso também o impostor dele tem o pior IoU. A meta da proposta é IoU ≥ 0,75 no LOD1 com ≤ 30% dos triângulos.

## 6. Render na GPU real (ambiente R)

### 6.1 WebGL2 (three 0.170, o mesmo do jogo), mangue-vermelho (46.125 / 7.363 / 3.005 triângulos por LOD)

`resultados/bench-rtx4060ti-webgl.json`. Triângulos e chamadas incluem a passada de sombra. "Árvores por nível" = LOD0/LOD1/LOD2/impostor desenhadas no quadro do meio da rajada.

| Modo | Árvores | Quadro p50 (ms) | p95 | CPU do render (ms) | GPU p50 (ms) | Chamadas | Triângulos/quadro | Árvores por nível |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| sem instancing | 1 | 6,3 | 7,6 | 0,2 | 4,57 | 10 | 92 mil | |
| sem instancing | 10 | 5,2 | 6,4 | 0,2 | 4,48 | 82 | 0,92 mi | |
| sem instancing | 100 | 3,9 | 28,6 | 0,9 | 2,58 | 701 | 8,0 mi | |
| sem instancing | 1.000 | 16,6 | 28,5 | **9,0** | 14,1 | 6.703 | 77 mi | |
| sem instancing | 10.000 | — | | | | | | não executado (> 2.000 objetos) |
| instancing | 1 | 1,3 | 1,9 | 0,1 | 0,83 | 10 | 92 mil | |
| instancing | 100 | 3,3 | 31,5 | 0,1 | 2,97 | 10 | 9,2 mi | |
| instancing | 1.000 | 15,3 | 39,0 | 0,1 | 14,5 | 10 | 92 mi | |
| instancing | 10.000 | **117,6** | 118,2 | 0,3 | 116,4 | 10 | 922 mi | |
| instancing + LOD + impostor | 100 | 2,0 | 18,6 | 0,1 | 1,56 | 22 | 1,3 mi | 8/27/40/0 |
| instancing + LOD + impostor | 1.000 | 7,7 | 9,1 | 0,2 | 6,73 | 23 | 1,4 mi | 6/27/130/500 |
| instancing + LOD + impostor | 10.000 | **4,5** | 27,2 | 1,2 | **2,36** | 23 | 1,5 mi | 8/25/130/6.339 |

- Sem instancing, o custo passa para a CPU (9 ms de chamadas para 1.000 árvores). Com instancing, a CPU fica em 0,1–0,3 ms em qualquer quantidade, e o gargalo vira triângulos: o tempo de GPU cresce em linha reta com eles (0,13–0,16 ms por milhão de triângulos).
- Com LOD + impostor, o custo **para de crescer** com o número de árvores: 10.000 custam menos que 1.000, porque as distantes viram impostores de 2 triângulos e a câmera da rajada fica mais longe. A CPU da escolha de LOD por instância (recorte por esfera + faixas) custa 1,2 ms para 10.000.
- Poucos exemplares com a câmera perto custam por pixel, não por triângulo (1 árvore sem instancing: 4,6 ms de GPU por causa do preenchimento das folhas e da sombra).
- Os p95 altos em linhas de 100 árvores vêm de picos isolados na rajada; o p50 é a referência.

### 6.2 Os sete geradores em render: 1.000 árvores da folhosa de controle

`resultados/bench-geradores-rtx4060ti-webgl.json`. Mesma câmera e luz. No modo LOD, a distribuição depende da largura da copa de cada gerador, então o número de árvores visíveis muda; compare principalmente o instancing.

| Gerador | tri LOD0 | GPU instancing (ms) | quadro instancing p50 | GPU LOD (ms) | quadro LOD p50 | geração no navegador (ms) | carga do worker (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|
| EZ-Tree | 22.566 | **11,7** | 12,2 | 2,56 | 3,1 | 107 | 577 |
| Viniverso | 34.216 | 12,2 | 12,9 | 2,05 | 2,6 | 116 | 2.189 |
| threejs-worldgen | 38.634 | 15,2 | 16,4 | **1,90** | 2,6 | 113 | 623 |
| TurboTwig | 45.626 | 16,6 | 17,2 | 2,55 | 3,4 | 296 | 463 |
| SeedThree | 45.972 | 20,1 | 20,8 | 3,71 | 4,4 | 170 | 680 |
| Fantasy Trees | 69.926 | 20,2 | 20,9 | 4,40 | 5,3 | 386 | 556 |
| ProcThreeTree | 216.292 | **85,5** | 86,7 | 3,20 | 3,9 | 634 | 1.650 |

O ProcThreeTree, o mais bonito de perto, é o único que não cabe num quadro de 60 Hz com 1.000 árvores sem LOD; com LOD ele cai para 3,2 ms.

### 6.3 WebGPU (three 0.187, `WebGPURenderer`)

Primeira rodada (`resultados/bench-rtx4060ti-webgpu-r1.json`): o modo "meshlets" deu tempos **iguais** ao instancing. Lendo o cache interno do `MeshletDrawingPipeline` no próprio navegador, todos os materiais da vegetação estavam recusados: o pipeline só aceita material de um lado, sem cor por vértice, sem `alphaToCoverage` e sem transparência, e devolve o resto ao pipeline comum **sem aviso**. Correção (commit `c55eabc`): no modo meshlets a floresta usa cópias compatíveis (cor média dos vértices no `material.color`; folhas com a face de trás como triângulos próprios). Depois dela o pipeline aceitou as quatro partes e desenhou 44 mil clusters (2,8 mi de triângulos) para 1.000 mangues no quadro inicial.

`resultados/bench-rtx4060ti-webgpu-r2.json`. Sem tempo de GPU separado (o Chrome não liberou `timestamp-query`); o quadro é o tempo de parede até a GPU terminar. "Clusters" e "triângulos desenhados" vêm do próprio pipeline (lidos a cada ~30 quadros). No modo LOD do WebGPU os impostores não entram (as árvores distantes ficam em LOD2), e no modo meshlets as folhas têm o dobro de triângulos.

| Modo (WebGPU) | Árvores | Quadro p50 (ms) | p95 | CPU (ms) | Chamadas | Clusters desenhados | Triângulos desenhados |
|---|---:|---:|---:|---:|---:|---:|---:|
| instancing | 100 | 3,5 | 22,5 | 0,2 | 312 | | |
| instancing | 1.000 | 9,1 | 42,2 | 0,2 | 312 | | |
| instancing | 10.000 | 58,3 | 65,4 | 0,5 | 88 | | |
| LOD por instância (CPU), sem impostor | 1.000 | 8,6 | 11,7 | 0,5 | 656 | | |
| LOD por instância (CPU), sem impostor | 10.000 | 10,1 | 39,5 | 2,7 | 664 | | |
| **meshlets** (recorte por frustum, oclusão e LOD por cluster na GPU) | 100 | 9,5 | 10,7 | 0,3 | 93 | 20.750 | 1,3 mi |
| **meshlets** | 1.000 | 9,6 | 14,3 | 0,2 | 88 | 52.601 | 3,4 mi |
| **meshlets** | 10.000 | **5,8** | 7,7 | 0,2 | 44 | 132.233 | 8,5 mi |

Comparando com o WebGL2 da seção 6.1, no mesmo PC e na mesma órbita de câmera:

| 10.000 mangues | Quadro p50 | Observação |
|---|---:|---|
| WebGL2, instancing sem LOD | 117,6 ms | 922 mi de triângulos |
| WebGPU, instancing sem LOD | 58,3 ms | mesma geometria; o WebGPU desenhou na metade do tempo |
| WebGL2, LOD + impostor (o que o jogo já usa) | **4,5 ms** | 1,5 mi de triângulos; 6.339 árvores em impostor |
| WebGPU, meshlets | 5,8 ms | 8,5 mi de triângulos, geometria cheia em toda distância, sem impostor |
| WebGPU, LOD na CPU sem impostor | 10,1 ms | |

Leitura:

- Com 100 e 1.000 árvores os meshlets ficaram em ~9,5 ms, **mais lentos** que o instancing simples com 100 (3,5 ms): os passes de recorte e de profundidade têm custo próprio. Com 10.000 caíram para 5,8 ms, 10 vezes menos que o instancing e perto do LOD + impostor. A câmera da rajada se afasta conforme a floresta cresce, então as linhas não diferem só no número de árvores.
- Nesse ponto de vista a câmera fica dentro da borda da floresta, e as árvores próximas escondem as do fundo: é o caso em que o recorte por oclusão mais ajuda. Num campo aberto visto de cima a vantagem deve ser menor; não foi medido.
- O LOD + impostor do WebGL2, que já é a técnica do jogo, continua o mais rápido e roda no celular. Os meshlets entregam **qualidade melhor** pelo mesmo custo (sem troca para impostor, sem salto visível de LOD), mas exigem WebGPU. Pelo princípio de não trocar o consolidado sem vantagem medida, a recomendação é manter o WebGL2 como padrão e os meshlets como modo opcional no PC, até medir no celular.
- Ganho do WebGPU sobre o WebGL2 sem LOD (58 contra 118 ms) não é só da API: os dois usam versões diferentes do three, filtros de sombra diferentes e o WebGL2 inclui a espera do `readPixels`. É indicativo, não conclusivo.

### 6.4 Resolução

`resultados/resolucoes-rtx4060ti-webgl.json`. WebGL2, mesmo PC, pixel ratio de 0,5 a 2 sobre o canvas de 1920×889.

| Cena | 960×444 | 1920×889 | 2880×1333 | 3840×1778 |
|---|---:|---:|---:|---:|
| instancing, 1.000 mangues: quadro p50 / GPU (ms) | 13,1 / 12,5 | 15,1 / 14,4 | 17,3 / 16,5 | 20,3 / 19,2 |
| LOD + impostor, 10.000 mangues: quadro p50 / GPU (ms) | 3,5 / 1,4 | 4,3 / 2,2 | 5,5 / 3,3 | 7,4 / 4,9 |

Com 92 mi de triângulos (instancing), quadruplicar os pixels custa só +35%: o gargalo é geometria. Com LOD + impostor, o custo passa a ser de pixels (GPU ×3,4 de 960 para 3840 de largura): é aí que reduzir a resolução no celular rende. A CPU não muda com a resolução (0,1–0,2 ms no instancing; 1,1–1,2 ms no LOD, que é a escolha de nível por instância).

## 7. Continuidade das junções (ambiente N)

`ferramentas/medir-juncoes.mjs` → `resultados/juncoes.json`. Madeira do LOD0 (tronco, galhos, raízes, cipós), vértices coincidentes soldados (tolerância 10⁻⁴ × altura). Conta peças desconectadas, arestas de borda (frestas e pontas abertas) e arestas não-variedade (3 ou mais triângulos). É uma medida topológica: tubos que se cruzam podem parecer contínuos na tela e ainda assim ser peças separadas. Ela diz se a malha serve para fusão, impressão 3D, remalhamento e meshlets sem fresta.

Mediana dos cenários de cada gerador, com os presets padrão:

| Gerador | peças | maior peça (% dos triângulos) | bordas por mil triângulos | não-variedade por mil |
|---|---:|---:|---:|---:|
| Fantasy Trees | 172 | **73%** | **34,9** | 0,06 |
| Viniverso | 373 | 24% | 38,0 | 0 |
| EZ-Tree | 220 | 7% | 67,2 | 0 |
| threejs-worldgen | 105 | 21% | 70,0 | 0 |
| TurboTwig (sem a solda CSG) | 438 | 2% | 80,0 | 0 |
| ProcThreeTree | 993 | 18% | 123,7 | 1,79 |
| SeedThree | 426 | 12% | 206,5 | 3,71 |

Modos de malha do motor autoral (seed 1000):

| Espécie | Modo | triângulos | peças | bordas | não-variedade | geração (ms, N) |
|---|---|---:|---:|---:|---:|---:|
| controle | tubos + colar | 29.438 | 384 | 1.634 | 0 | 122 |
| controle | híbrido (base por SDF) | 35.516 | 377 | 1.572 | 0 | 253 |
| controle | tudo SDF, ciclo 1 | 23.416 | 438 | 0 | 3 | — |
| controle | tudo SDF, ciclo 2 | 95.644 | **1** | **0** | **0** | 454 |
| figueira-mata-pau | tudo SDF, ciclo 1 | 31.368 | 431 | 0 | 3 | — |
| figueira-mata-pau | tudo SDF, ciclo 2 | 124.424 | **1** | **0** | **0** | 332 |
| coral-de-fogo | SDF | 37.240 | 1 | 0 | 0 | 136 |
| árvore brônquica | SDF | 68.960 | 1 | 0 | 0 | 157 |
| escultura biomórfica | SDF | 70.350 | 1 | 0 | 0 | 183 |

No ciclo 1, os galhos mais finos que o voxel passavam entre as amostras da grade e viravam contas soltas (438 peças fechadas). No ciclo 2, nenhum cone fica abaixo de 0,9 voxel e a árvore inteira vira **uma peça fechada e variedade**. O custo é visível: os ramos finos engrossam até o tamanho do voxel (aspecto de coral numa folhosa de 10 m) e os triângulos quadruplicam. Por isso o padrão das árvores continua sendo tubos + colar ou híbrido, e o "tudo SDF" fica para corais, anatomia, esculturas e peças para impressão. Também no ciclo 2, os LODs do modo SDF passaram a podar os ramos finos (LOD1/LOD2 da folhosa: 37% e 24% do LOD0, antes 75% e 57%).

## 8. Celular

Só emulação (ambiente M): a página carrega sem erro, detecta "móvel", começa com 75% da resolução, compacta o painel e o HUD, e o impostor cai para textura de 8 bits quando falta `EXT_color_buffer_float`. Se o primeiro quadro medido passar de 40 ms, a resolução cai para 50%. **Nenhum número de desempenho de celular foi medido.** O próximo passo é abrir o artefato no celular do projeto e rodar o benchmark (botão no painel "Floresta e instancing"; o JSON pode ser baixado ou copiado).

## 9. Matriz de pontuação

`ferramentas/pontuar.py` → `resultados/pontuacao.json`. Cada critério tem uma regra escrita no script; só a "avaliação visual" é opinião (dada olhando as capturas lado a lado) e pode ser trocada no topo do script.

| Critério (peso) | Regra |
| --- | --- |
| Fidelidade morfológica (25%) | 40% cobertura dos 4 biomas (1 = espécie real, 0,7 = tipo genérico do bioma, 0,4 = substituto de outro bioma) + 20% junções (metade: maior peça; metade: 1 − bordas por mil ÷ 200) + 40% avaliação visual |
| Desempenho (25%) | 50% GPU com 1.000 árvores em instancing (melhor ÷ medido) + 25% IoU do LOD1 + 25% tempo de geração em escala log (30 ms = 100, 2 s = 0) |
| Liberdade de edição (20%) | controles universais do laboratório mapeados para parâmetros nativos, de 15 |
| Integração com o Viniverso (20%) | roda com o three 0.170 do site ou sem three (40; 20 se só isolado em worker com outro three) + worker ≤ 400 KB (20; ≤ 1 MB: 10) + partes separadas exatas (20 × partes ÷ 5; heurística vale metade) + entrega o esqueleto (20) |
| Manutenção e licença (10%) | licença permissiva (50) + último commit ≤ 3 meses (30; ≤ 6: 20; mais: 10) + versão ≥ 1.0 (20; 0.x: 10; alfa, 0.0.0, sem versão ou experimental: 5) |

| Gerador | Fidelidade | Desempenho | Edição | Integração | Manutenção | **Total** | Só o medido* |
|---|---:|---:|---:|---:|---:|---:|---:|
| Viniverso (autoral) | 78,5 | 84,3 | 100 | 100 | 85 | **89,2** | 76,0 |
| EZ-Tree | 47,3 | 96,4 | 86,7 | 72 | 90 | 76,7 | **82,4** |
| threejs-worldgen | 60,6 | 80,9 | 60 | 70 | 85 | 69,9 | 70,5 |
| Fantasy Trees | 60,5 | 61,3 | 46,7 | 80 | 90 | 64,8 | 72,2 |
| TurboTwig | 32,2 | 63,6 | 93,3 | 76 | 65 | 64,3 | 56,9 |
| ProcThreeTree | 71,6 | 35,0 | 86,7 | 30 | 100 | 60,0 | 60,1 |
| SeedThree | 44,2 | 69,9 | 66,7 | 40 | 85 | 58,4 | 63,6 |

\* "Só o medido": desempenho, manutenção e as partes da fidelidade que não dependem dos presets (junções e avaliação visual), reponderados. Tira os três itens em que o motor autoral ganha por construção: ele foi feito para os controles do laboratório (edição), para o formato do laboratório (integração) e com presets para os biomas pedidos (cobertura).

Detalhe dos componentes:

| Gerador | cobertura | junções | visual (opinião) | render | IoU LOD1 | geração |
|---|---:|---:|---:|---:|---:|---:|
| Viniverso | 100 | 52,6 | 70 | 95,8 | 67,3 | 78,3 |
| EZ-Tree | 20 | 36,6 | 80 | 100 | 89,0 | 96,4 |
| threejs-worldgen | 70 | 42,8 | 60 | 77,3 | 84,7 | 84,4 |
| Fantasy Trees | 37,5 | 77,7 | 75 | 58,0 | 79,9 | 49,3 |
| TurboTwig | 10 | 31,0 | 55 | 70,7 | 90,7 | 22,5 |
| ProcThreeTree | 75 | 28,0 | 90 | 13,7 | 88,4 | 24,1 |
| SeedThree | 37,5 | 5,8 | 70 | 58,4 | 86,2 | 76,9 |

Veredito por biblioteca:

- **EZ-Tree**: o mais eficiente em tudo que foi medido (geração, GPU, LODs e impostor). Não tem espécies brasileiras, raízes nem cipós. Boa base de comparação e boa referência de parâmetros; não substitui o motor autoral nos biomas pedidos.
- **ProcThreeTree**: o melhor visual de perto e o único com espécies brasileiras de verdade no catálogo e textura de folha própria; pesado demais para floresta sem LOD (85 ms para 1.000) e exige three 0.187. Vale como **referência visual e botânica** e como fonte de ideias para o atlas de folhas.
- **threejs-worldgen**: leve e rápido, com tipos por bioma (incluindo mangue e cacto), mas baixo polígono. Opção para o fundo distante ou para celular fraco.
- **Fantasy Trees**: as melhores junções entre as bibliotecas (base fundida por SDF), mesmo three do site; estilizado e com poucos controles mapeados.
- **TurboTwig**: LODs que mais preservam a silhueta, mas a geração mais lenta e versão 0.0.0; a solda CSG (manifold) é a alternativa a testar para junções exatas.
- **SeedThree**: 38 espécies e API headless; as piores junções (cacto em 3.503 peças) e versão alfa.
- **Viniverso (autoral)**: o único que cobre os três biomas com espécies reais, raízes aéreas, rizóforos, sapopemas, cipós e estruturas não-árvore, entrega o esqueleto e roda nos dois renderizadores; perde em LOD (IoU) e no visual das folhas.

## 10. Ciclos de correção (problema → hipótese → mudança → nova medida)

| # | Problema observado | Causa encontrada | Mudança | Resultado medido |
|---|---|---|---|---|
| 1 | copas em guarda-chuva (jurema, figueira, jequitibá) sem galhos | o fuste parava antes de alcançar os atratores da copa | fuste sobe até haver atrator ao alcance | copas crescem (capturas S) |
| 2 | LOD1/LOD2 com NaN | filtro de folhas lia o comprimento já alterado | comprimento capturado antes | LODs válidos |
| 3 | folhas pretas ou invisíveis | linha do atlas invertida em V | inversão corrigida; ramos de folhas; alphaToCoverage | folhas visíveis (capturas S e R) |
| 4 | SDF com "contas de rosário" e sapopemas em treliça | mínimo suave dentro do mesmo galho; cones para estruturas laminares | mínimo comum por cadeia, suave entre cadeias; lâminas | junções lisas (capturas S) |
| 5 | LOD2 do mandacaru vazio | poda por raio mínimo removia tudo | limite do raio mínimo; tronco nunca podado | LOD2 com tronco e braços (captura S) |
| 6 | folhas do ProcThreeTree invisíveis | UV de atlas 2×2 dele no atlas 4×4 do lab | textura nativa via `generateMaps` | folhas com a textura dele |
| 7 | impostor deslocado e lavado | assado fora do eixo; viewport multiplicado pelo pixel ratio; tone mapping duplo | assar centrado, viewport do render target, half float, tone mapping no shader | IoU do impostor 0,55–0,87 |
| 8 | modo sem instancing: 4 s e 647 MB | `userData` com material copiado em cada clone | WeakMap | montagem de 1.000 em 30 ms (R) |
| 9 | FPS de 1 Hz no PC do laboratório | rAF limitado pelo Chrome | medição em rajada com sincronização | tempos estáveis (R) |
| 10 | LOD estrutural com IoU baixo | folhas do LOD1 sorteadas de novo | LOD1/LOD2 usam subconjunto das folhas do LOD0, cartões maiores | LOD1 15% tri, IoU 0,616 → 0,673 |
| 11 | "tudo SDF" com 438 peças | ramos mais finos que o voxel | raio mínimo de 0,9 voxel | 1 peça, 0 bordas |
| 12 | LODs do "tudo SDF" quase do tamanho do LOD0 | a poda por raio não valia no SDF | poda por raio nos LODs do SDF | LOD1 75% → 37% |
| 13 | meshlets iguais ao instancing | materiais recusados sem aviso pelo pipeline | cópias compatíveis | 44 mil clusters desenhados pelo pipeline |

## 11. Limitações e o que não foi feito

- **Celular real não medido** (só emulação).
- **Resoluções**: medidas só no PC do laboratório (6.4), por pixel ratio; sem tela de dpr > 1 real.
- **Botânica não validada**: os presets descrevem o hábito geral (rizóforos do mangue-vermelho, pneumatóforos do mangue-preto, candelabro do mandacaru, sapopemas do jequitibá, raízes da figueira-mata-pau); não foram comparados com medições de campo.
- **Folhas**: o motor autoral usa um atlas genérico 4×4 desenhado em canvas; é a maior diferença visual contra o ProcThreeTree.
- **WebGPU**: sem timestamp-query, então sem tempo de GPU separado; os contadores de triângulos do `WebGPURenderer` acumulam entre quadros e foram descartados; os impostores não entram no modo LOD do WebGPU (as árvores distantes ficam em LOD2); sombras e filtro de folhas diferem do WebGL2, então a comparação WebGL2 × WebGPU é indicativa.
- **Meshlets**: para entrar no pipeline, as folhas perdem `alphaToCoverage` e ganham faces duplicadas (o dobro de triângulos de folha) e a casca perde a variação de cor por vértice.
- **TurboTwig** sem a solda CSG, que é o recurso que mais interessaria para as junções.
- **EZ-Tree** sem as texturas de folha do repositório (Git LFS); usou o atlas do laboratório.
- **Compute WGSL próprio** não implementado: o recorte e o LOD por cluster na GPU vêm do `MeshletDrawingPipeline` do three; a escolha de LOD por instância na CPU custou 1,2 ms para 10.000 árvores, então não houve gargalo que justificasse.
- **Autoavaliação**: a matriz pontua o próprio motor; ver a coluna "só o medido".

## 12. Como reproduzir

```sh
node laboratorio/vegetacao/ferramentas/medir-geracao.mjs 5      # geração (N)
node laboratorio/vegetacao/ferramentas/medir-juncoes.mjs        # junções (N)
python3 laboratorio/vegetacao/ferramentas/pontuar.py           # matriz
python3 laboratorio/vegetacao/ferramentas/teste-navegador.py capturas basico   # fumaça (S)
```

Render: abrir o laboratório no aparelho, *Floresta e instancing → Rodar benchmark* e *Comparar geradores*; *Visualização → Avaliar LODs*. No console: `__lab.benchmark({ contagens: [1, 10, 100, 1000, 10000] })`.
