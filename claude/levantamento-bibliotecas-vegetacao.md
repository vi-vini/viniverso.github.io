# Levantamento: bibliotecas de vegetação procedural

Detalhes, medições e método em [`laboratorio/vegetacao/RELATORIO.md`](../laboratorio/vegetacao/RELATORIO.md) (branch `experiment/procedural-vegetation`).

Requisitos de GPU: a geração das seis roda na CPU, sem extensão WebGL. Só os editores/renderizadores delas pedem extensões: o editor do ProcThreeTree verifica `EXT_color_buffer_float` (passe de folhagem e traçado) e o renderizador do TurboTwig usa `EXT_texture_filter_anisotropic`; nenhum dos dois entra no laboratório. O que pede `EXT_color_buffer_float` é o impostor do laboratório (cai para 8 bits sem ela). Os meshlets exigem WebGPU.

| Candidato | Licença | Último commit | Motor | Peso | Veredito | Testado onde |
| --- | --- | --- | --- | --- | --- | --- |
| ProcThreeTree | MIT | 2026-12-16 | three ^0.187 | worker 1,6 MB; 216 mil tri; 727 ms; 85 ms de GPU para 1.000 sem LOD | referência visual e botânica (espécies brasileiras, textura de folha própria) | N, S, R |
| threejs-worldgen | Apache-2.0 | 2026-12-14 | three ^0.186 (roda com 0.170) | 323 KB; 2–43 mil tri; 6–58 ms | alternativa leve para fundo e celular fraco | N, S, R |
| Fantasy Trees | MIT | 2026-10-11 | three ^0.170 | 343 KB; 17–108 mil tri; 97–492 ms | melhores junções entre as bibliotecas; estilizado | N, S, R |
| EZ-Tree | MIT | 2026-07-16 | three ^0.167 | 308 KB; 14–23 mil tri; 26–35 ms; 11,7 ms para 1.000 | o mais eficiente medido; sem biomas brasileiros | N, S, R |
| SeedThree | MIT | 2026-12-02 | three ^0.184 | 647 KB; 10–53 mil tri | 38 espécies, alfa, junções fracas | N, S, R |
| TurboTwig | MIT | 2026-04-06 | sem three (WebGL2 próprio) | 51 KB; 73 mil tri; 777–868 ms | LODs que mais preservam a silhueta; solda CSG não testada | N, S, R |
| Motor autoral do Viniverso | do projeto | — | sem three no worker; WebGL2 e WebGPU | 111 KB; 14–48 mil tri; 14–220 ms com 3 LODs | base proposta para o Vegetation Engine | N, S, R, M |

N = Node na nuvem (geração e junções). S = Chrome headless com SwiftShader: só erros, capturas e IoU de LOD, **sem valor de desempenho**. R = PC do laboratório, RTX 4060 Ti (WebGL2 e WebGPU). M = emulação de iPhone: só carregamento e quedas de qualidade. **Celular real: não medido.**
