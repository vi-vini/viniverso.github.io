# Plano: cajueiro procedural com geometria virtualizada (meshlets)

Branch `experimento/cajueiro-nanite`, criada a partir de `experiment/procedural-vegetation` para reaproveitar o motor do laboratório de vegetação (esqueleto, tubos, SDF, medições). Nada vai para a `main` antes da avaliação.

Objetivo: **uma árvore**, um cajueiro, gerado por um grafo procedural no estilo das ferramentas de árvore do Houdini e desenhado pelo pipeline de meshlets do three (WebGPU), com **folhas de geometria de verdade, sem cartões com transparência**. Depois de aprovado, o mesmo caminho para várias árvores.

## 0. De onde partimos

| O que | Onde | O que aproveitar | O que muda |
| --- | --- | --- | --- |
| Cajueiro do jogo (`mkCajueiro`) | `quatro-momentos/index.html` (main), WebGL2 | 8 galhos-mestres longos e quase horizontais, galhos secundários, a "saia" de 22 galhos que descem até o chão, nó da forquilha e colo do tronco, casca procedural no shader (fissuras, líquen), folhas secas, aves, regras que deixam a rota da câmera livre | galhos desenhados à mão com `Math.random` (não repete); copa feita com tufos instanciados das folhas com alpha do `Fruit_Tree_01` do Unity |
| Laboratório de vegetação | `laboratorio/vegetacao/` (esta base) | esqueleto, tubos com transporte paralelo e colar, SDF para junções, formato `viniverso.vegetacao/1`, workers, medição em rajada, IoU de silhueta, modo meshlets | o cajueiro vira um preset com nós próprios |
| Cena 1 com meshlets | `quatro-momentos/nanite.html` (`experimento/cena1-nanite`) | three 0.187 + `MeshletDrawingPipeline`, 24,8 mi de triângulos; cor por vértice via `colorNode = attribute('color')`, que o pipeline aceita; atributos quantizados convertidos para float32 | — |
| Estudo Nanite | `estudo-nanite/` | notas, protótipo WebGL2 de LOD por clusters (fallback sem WebGPU) | — |

Restrições do `MeshletDrawingPipeline` (lidas no código do three 0.187 e medidas no laboratório):

- O pipeline recusa, **sem avisar**, material de dois lados, `vertexColors`, `alphaToCoverage`, `alphaHash`, transparência e `alphaTestNode`. Cartão com alpha não entra. **Isso favorece a folha de geometria.**
- Ele aceita `InstancedMesh`, objetos `LOD` (níveis escolhidos na GPU por distância) e `positionNode` (deformação). Se o nó lê outros atributos, o objeto deixa de ser recortado.
- A LOD automática usa o meshoptimizer com `Prune`, que **remove peças soltas** quando o erro permite. Numa copa de folhas soltas, isso afina a copa com a distância. É o problema que o Nanite Foliage resolve com voxels (fase 4).

## 1. Referências

**Nanite Foliage (Unreal 5.7, demo do The Witcher 4).** O que copiar, em versão web:

- **Assemblies:** um "tronco base" com malha própria e "peças" (ramos com folhas) instanciadas por matrizes. Na documentação, uma árvore de exemplo tem 41 mi de triângulos, 12 peças únicas e 2.160 instâncias, e o asset da maior árvore do demo caiu de ~3,5 GB para ~29 MB. → Nossa versão: `InstancedMesh` de peças sobre o esqueleto.
- **Voxels** para a geometria agregada ao longe (blocos de 4×4×4, até 128 por cluster), escolhidos só quando erram menos que os triângulos. → Fase 4.
- **Vento por ossos**, não por deslocamento de vértice; peças presas rígidas ao osso. → Fase 5.
- **Sem máscara alpha**: folhas e agulhas modeladas como geometria.

**Ferramentas de árvore do SideFX Labs (Houdini).** Cadeia de nós: Tree Controller → Trunk Generator → Branch Generator (encadeado por ordem de galho) → Branch Placer → Leaf Generator / Simple Leaf. A saída é a malha e as curvas internas, usadas para simulação. → Nosso grafo terá os mesmos nós, em JSON, cada um com seed e parâmetros, e guardará as curvas para o vento. O Procedural Vegetation Editor do Unreal simula o crescimento por distribuição de hormônios; fica como ideia para a fase 1.

**Substance Designer.** Material de casca feito como grafo: ruídos, células, warp direcional e slope blur, que dão altura, normal, AO e rugosidade. Sai em textura gerada uma vez no navegador e cacheada. As folhas não precisam de textura com alpha; só cor por vértice e um detalhe de nervura.

**Botânica do cajueiro (Anacardium occidentale).**

- Árvore pequena, de 1,5 a 10 m (até 15), copa larga e ramificação tortuosa (monografia do NYBG).
- O Cajueiro de Pirangi, na Grande Natal: os galhos crescem para os lados, encostam no chão com o próprio peso e criam raízes adventícias, virando novos troncos. É a mesma lógica da "saia" do jogo, levada ao extremo.
- A confirmar com as fotos do projeto: tamanho e forma da folha (obovada, coriácea), folhas agrupadas nas pontas dos ramos, folhas novas avermelhadas, altura da forquilha e quantos galhos-mestres saem dela.

## 2. Arquitetura

```
grafo procedural (worker, seed)          montagem                   render (WebGPU)
Controle → Tronco → Ramificação ×n  →  malha base (tronco+galhos)  →  MeshletDrawingPipeline
         → Posicionador → Folhas       peças: ramos com folhas         (recorte por frustum, oclusão,
         (curvas + esqueleto)          (6–12 variações, instanciadas)   LOD por cluster)
                                       níveis distantes (fase 4)    →  THREE.LOD na GPU
                                                                    →  fallback WebGL2 (malha fundida
                                                                       simplificada / impostor)
```

Princípios do laboratório que continuam valendo: geração separada do render, o mesmo seed gera a mesma árvore, só números medidos, dizer onde foi medido e não trocar o que já funciona no jogo sem vantagem medida.

## 3. Fases e tarefas

Cada tarefa diz o que entrega, como se mede e onde: **N** é Node na nuvem, **S** é Chrome headless com SwiftShader (só validade e capturas), **R** é o PC do laboratório (RTX 4060 Ti) e **M** é o celular.

### Fase 0: referências e medidas (feita em 17/12, ver [`referencias/REFERENCIAS.md`](referencias/REFERENCIAS.md))

Resultado: 9 fotos e 4 quadros de vídeo do usuário no repositório (sem metadados); contorno da folha medido (comprimento ÷ largura 2,14, largura máxima a 65% da base); abertura da copa vista de baixo ~9% de céu; paleta de casca, folha, folha seca e areia; ficha `referencias/medidas/medidas.json` com literatura e fotos. Faltam uma foto da árvore inteira e uma escala.


- **T0.1** Juntar as referências que você já tem (folhas, copa, troncos, divisão do tronco; os slides) em `referencias/`. **Preciso que você mande ou diga onde estão.**
- **T0.2** Tirar delas uma ficha de medidas, `referencias/medidas.json`, com:
  - altura total e da forquilha, diâmetro da copa, número de galhos-mestres e ângulo deles;
  - comprimento dos entrenós e folhas por roseta;
  - comprimento e largura da folha, cores amostradas (casca, folha adulta, folha nova, verso).
- **T0.3** Silhuetas de referência (frente, lado e, se houver, de cima) recortadas como máscara, para comparar por IoU.
- **T0.4** Ler o cajueiro do chat anterior se você mandar o link ou o arquivo; daqui eu só achei o resultado dele no código do jogo.

### Fase 1: grafo procedural no estilo Houdini (N, S)

**Primeira versão (17/12): cajueiro comum.** `gerador/cajueiro.js` e `index.html`. Medido:

- N (Node na nuvem): seed 1000 gera 93.617 folhas em 10.414 rosetas (8 variações instanciadas), 5,76 mi de triângulos de folha e 323 mil de madeira; só 328 mil triângulos guardados. Geração de 150–190 ms; o mesmo seed repete a árvore byte a byte.
- R (RTX 4060 Ti, WebGPU): o pipeline de meshlets aceitou os dois materiais e desenhou 1,85 mi de triângulos em 28.838 clusters no enquadramento de frente. A página ficou no limite de 60 quadros/s em todos os modos; com uma árvore só não dá para separar meshlets do desenho comum (vai para o benchmark da fase 3).
- Céu visto de baixo (R, 4 pontos por árvore): seed 1000 13,7%, 1001 5,3%, 1002 6,4%, 1003 27,7%; nas fotos, 8,5–8,9%. Média perto da meta, mas varia muito de seed para seed: copa com lados vazios em algumas.

- **T1.1** Nós `controle`, `tronco`, `ramificacao` (encadeável por ordem), `posicionador`, `folhas`, `folhaSimples`; grafo em JSON; seed determinística; roda num worker. Saída: esqueleto com curvas, raios, ordem e "peso" acumulado de cada galho.
- **T1.2** Regras do cajueiro:
  - fuste curto e forquilha baixa, que se divide em 3 a 5 galhos-mestres (a divisão do tronco das referências);
  - galhos quase horizontais, tortuosos, com quebras de direção. Hipótese a conferir nas fotos: a ponta floresce e o galho continua por um broto lateral, o que dá o zigue-zague;
  - curvatura pelo peso (modelo de tubos: o peso cresce com o comprimento que o galho carrega);
  - saia de galhos que descem até o chão, com a opção "Pirangi" (0 a 1): o galho que encosta no solo enraíza e sobe como novo tronco;
  - folhas em rosetas nas pontas dos ramos, com o miolo da copa sem folhas;
  - o caju e a castanha como peças opcionais.
- **T1.3** Painel com os parâmetros e as vistas de frente, lado e de cima.
- **Aceite:**
  - o mesmo seed dá a mesma árvore;
  - a folha gerada segue o contorno medido (IoU ≥ 0,9 contra `folha-5939-mascara.png`);
  - vista de baixo, na mesma direção das IMG_5936/5937, mostra entre 6% e 12% de céu;
  - tortuosidade comparada a olho com IMG_5934 e IMG_5932, lado a lado;
  - silhueta de frente com IoU ≥ 0,7 só quando houver a foto da árvore inteira.

### Fase 2: geometria (N, S)

- **T2.1** Malha base: tubos com colar e SDF só nas forquilhas, para a junção sair numa peça fechada (a medição de junções do laboratório já existe).
- **T2.2** Folha de geometria: lâmina obovada com a nervura central dobrada em V, pecíolo e leve torção. Três resoluções (cerca de 24, 12 e 6 triângulos). Como o pipeline só aceita um lado, a folha tem as duas faces com espessura mínima e normais corretas dos dois lados.
- **T2.3** Peças ("assemblies"): de 6 a 12 variações de ramo terminal com a sua roseta de folhas, geradas pelo próprio grafo, e uma lista de matrizes que as prende ao esqueleto.
- **T2.4** Duas montagens para comparar: (a) peças instanciadas, que pesam pouco na memória; (b) tudo fundido numa malha só, em que a LOD pode juntar peças vizinhas.
- **Medir:** triângulos, memória das duas montagens e tempo de geração.

### Fase 3: página com o pipeline de meshlets (S, R)

- **T3.1** Página `laboratorio/cajueiro-nanite/index.html` com three 0.187 WebGPU, `MeshletDrawingPipeline` e a mesma câmera de frente enquadrando ~90% da tela. Ela traz:
  - a vista de clusters (`meshlet.debug`);
  - um HUD com clusters e triângulos desenhados;
  - a chave entre o pipeline de meshlets e o comum;
  - a chave entre peças instanciadas e malha fundida.
- **T3.2** Materiais em TSL:
  - casca: o shader do jogo (fissuras, líquen) portado para nós, mais a textura no estilo Substance;
  - folha: `colorNode` com a cor por vértice, frente e verso de cores diferentes e um falso translúcido contra o sol.
  - Ao carregar, conferir no `_materials` do pipeline que todos foram aceitos (lição do laboratório).
- **T3.3** Sombras: medir quanto a passada de sombra custa com folhas de geometria.
- **Medir (R):** tempo de preparo dos clusters (`createMeshlets`), memória, quadro p50/p95 perto, a meia distância e longe, e clusters e triângulos desenhados. Comparar com o cajueiro atual do jogo (alpha, WebGL2) na mesma câmera.

### Fase 4: LOD da folhagem, o problema que o Nanite resolve com voxels (S, R)

- **T4.1** Linha de base: a LOD do pipeline com `Prune`. Medir quanto a copa perde (IoU e cobertura de pixels) a 2,5, 6 e 14 alturas.
- **T4.2** Três alternativas como níveis de um `THREE.LOD`, que o pipeline escolhe na GPU:
  - (a) **tufos**: cada roseta vira um volume fechado de poucos triângulos com a cor média das folhas, preservando a área;
  - (b) **casca de voxels**: densidade de área foliar numa grade, transformada em superfície (Marching Cubes, já existe no motor) ou em faces de blocos, no espírito dos voxels do Nanite;
  - (c) **impostor**, que já existe no laboratório.
- **T4.3** Se os níveis por objeto não bastarem, estudar a extensão do `MeshletGeometryUtils` para aceitar níveis próprios por grupo de clusters.
- **Aceite:** a 6 alturas, IoU ≥ 0,85 com ≤ 10% dos triângulos do LOD0 (meta inicial).

### Fase 5: vento (R)

- **T5.1** Ossos tirados do esqueleto (galhos-mestres e secundários). As peças seguem rígidas o osso delas, como no Nanite: basta atualizar as matrizes das instâncias a cada quadro, e o recorte continua funcionando.
- **T5.2** Balanço leve da malha base com um `positionNode` que só lê a posição, para o pipeline continuar recortando.
- **Medir:** custo por quadro e se o recorte segue ativo.

### Fase 6: mais de uma árvore (R, M)

- **T6.1** De 3 a 5 variações (seed, idade, grau de "Pirangi").
- **T6.2** Floresta de 1, 10, 100 e 1.000 árvores. Perto, as peças instanciadas; longe, o nível fundido ou de voxels por árvore. Se cada árvore tiver ~2.000 peças (a ordem do exemplo da Epic), 1.000 árvores somam 2 mi de matrizes (~128 MB), o que obriga essa troca por distância.
- **T6.3** O mesmo benchmark do laboratório, com a mesma câmera, e o fallback WebGL2 medido no celular.

### Fase 7: no jogo (só depois da sua aprovação)

- **T7.1** Cópia de teste da Cena 1 (como `nanite.html`) com o cajueiro novo no lugar do atual, mantendo a rota da câmera livre, as aves e as folhas secas.
- **T7.2** O site continua com o cajueiro atual no WebGL2 até a medição no celular.

### Fase 8: relatório

- **T8.1** Relatório com tudo o que foi medido e onde, imagens lado a lado (referência, cajueiro atual, cajueiro novo), limitações e a decisão de seguir ou não.

## 4. Riscos

- O `MeshletDrawingPipeline` é um addon experimental do three; pode mudar entre versões. Fixar a 0.187.
- WebGPU falta em muitos celulares; o fallback WebGL2 é obrigatório.
- Folhas de geometria multiplicam os triângulos. O orçamento sai da medição da fase 3, não de chute.
- A LOD automática apaga folhas ao longe (fase 4); sem resolver isso, a árvore "careca" ao longe é pior que a atual.
- Sem as fotos de referência, a forma fica no olho; a fase 0 vem primeiro.

## 5. Fontes

- Unreal Engine, Nanite Foliage: https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-foliage
- Unreal Engine, Nanite Assemblies: https://dev.epicgames.com/documentation/unreal-engine/nanite-assemblies
- Unreal Engine 5.7 (PVE, assemblies, skinning): https://www.unrealengine.com/en-US/news/unreal-engine-5-7-is-now-available
- SideFX Labs Tree Tools: https://sidefxlabs.artstation.com/projects/PoLJlo e https://www.sidefx.com/tutorials/tree-generator
- Mitchell e Mori (1987), monografia de Anacardium (NYBG): https://sweetgum.nybg.org/science/world-flora/monographs-details/?irn=28155
- Cajueiro de Pirangi: https://catracalivre.com.br/noticias/no-litoral-do-rio-grande-do-norte-uma-cidade-abriga-um-unico-cajueiro-que-ocupa-cerca-de-8-500-metros-quadrados-e-entrou-para-o-guinness-como-o-maior-do-mundo/
- Código do three 0.187: `examples/jsm/pipelines/MeshletDrawingPipeline.js` e `examples/jsm/utils/MeshletGeometryUtils.js`
