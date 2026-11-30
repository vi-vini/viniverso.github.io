## Páginas 23‑44: resumo  

1. **Visibility Buffer** – escreve ao rasterizar apenas **depth + InstanceID + TriangleID** (às vezes barycentric) para cada pixel; o shader de material lê esse buffer, recupera os vértices do triângulo indicado e interpola atributos.  
2. **Um único draw call para geometria opaca** – toda a cena é rasterizada em uma única passagem GPU‑driven; não há pre‑pass de profundidade nem múltiplas rasterizações por objeto.  
3. **Escala sub‑linear desejada** – a renderização deve depender do número de pixels (resolução) e não do número total de triângulos; portanto precisa de **LOD** (Level‑of‑Detail) por **cluster**.  
4. **Hierarquia de clusters (DAG)** – os triângulos são agrupados em clusters de tamanho fixo (ex.: 128 triângulos) formando uma árvore de LOD; nós pais contêm versões simplificadas dos filhos.  
5. **Corte de LOD em tempo de execução** – a árvore é percorrida para encontrar um **cut** que satisfaça um critério de erro visual (LOD error) baseado no espaço de tela; diferentes partes da mesma malha podem usar LODs diferentes.  
6. **Virtualização de geometria** – apenas o corte selecionado (folhas) precisa estar em memória; nós podem ser carregados sob demanda (semelhante a **virtual texturing**).  
7. **Problema de fissuras (cracks) entre clusters** – LOD independente pode gerar descontinuidade nas bordas; solução proposta: agrupar clusters vizinhos temporariamente para que tomem a mesma decisão de LOD e, em níveis alternados, liberar as arestas bloqueadas.  
8. **Alternância de grupos de borda** – em cada nível da árvore os grupos de clusters são diferentes, de modo que arestas bloqueadas em um nível ficam livres no próximo, evitando acúmulo de “cru‑ft”.  
9. **Alternativas consideradas** – dependências implícitas (skirt, tetra‑puzzles, progressive buffers) e dependências explícitas (Quick‑VDR, Batched Multi‑Triangulation); a abordagem adotada combina dependência explícita com agrupamento de clusters.  
10. **Limite prático** – clusters de **128 triângulos** são usados para garantir que a GPU possa processar lotes de 128‑tri‑wide de forma eficiente.

---

## Algoritmos e números  

| Item | Descrição / Passo | Valores / Limites citados |
|------|-------------------|---------------------------|
| **Visibility Buffer Write** | Rasteriza cada triângulo uma única vez, grava `depth`, `InstanceID`, `TriangleID` (e opcionalmente barycentric) por pixel. | – |
| **Material Pass** | Para cada pixel: ler o buffer, buscar os 3 índices do triângulo, ler as posições, transformar ao espaço de tela, derivar coordenadas baricêntricas, interpolar atributos. | – |
| **Cluster size** | Agrupa triângulos em blocos fixos. | **128 triângulos por cluster** |
| **Árvore de LOD (DAG)** | Cada nó contém uma versão simplificada dos seus filhos. | – |
| **Corte de LOD** | Percorre a árvore a partir da raiz; seleciona um nó se o **erro LOD** (projeção em tela) estiver abaixo de um limiar; caso contrário desce para os filhos. | – |
| **Virtualização** | Apenas os nós folha do corte são mantidos em RAM / GPU; demais nós podem ser descartados ou carregados sob demanda. | – |
| **Agrupamento para evitar cracks** | Detecta grupos de clusters que compartilhariam arestas; força‑os a escolher o mesmo LOD naquele nível. | – |
| **Alternância de grupos** | Em nível k os grupos são diferentes dos de nível k‑1, de forma que arestas bloqueadas em k são liberadas em k+1. | – |
| **Limite de escala** | A abordagem visa que o custo de rasterização seja ~O(pixels) em vez de O(triângulos). | – |
| **Memória** | Não é necessário manter a árvore completa em memória; apenas o corte ativo. | – |

---

## Aplicável ao nosso motor Three.js  

### O que dá para usar no navegador  

| Possibilidade | Como implementar (WebGPU / fallback WebGL2) |
|---------------|----------------------------------------------|
| **Visibility Buffer** | Crie um *render target* com 3 canais (R‑depth, G‑instanceID, B‑triangleID) usando `GPUTextureFormat.r32float` + `r32uint` ou pack em 32‑bit. No fragment shader da primeira passagem escreva esses valores. No segundo passe (material) leia o buffer via `textureLoad` (WebGPU) ou `sampler2D` (WebGL2) e faça a reconstrução dos vértices usando *SSBO* / *Uniform Buffer* contendo os índices dos triângulos. |
| **Clusterização estática (128 tri/cluster)** | Pré‑processamento offline (Node.js) gera buffers de índices por cluster e cria uma DAG em buffers de GPU (arrays de `uint32`). No runtime, envie apenas o corte ativo (lista de clusters). |
| **Corte de LOD baseado em erro de tela** | No JavaScript, calcule o *screen‑space error* (por ex.: distância ao plano de projeção × fator de escala) para cada nó da DAG; selecione o corte e envie a lista de clusters como *indirect draw* (WebGPU) ou *drawElementsInstanced* (WebGL2). |
| **Virtualização (streaming)** | Use a API `GPUBuffer.mapAsync` (WebGPU) ou `fetch` + `ArrayBuffer` (WebGL2) para carregar dinamicamente os buffers dos clusters que entram no corte; descarte os que saem. |
| **Agrupamento para evitar cracks** | Durante a fase de construção offline, gere grupos de clusters e armazene um *group‑ID* por cluster; no runtime, ao escolher LOD, force clusters do mesmo grupo a usar o mesmo nível. |
| **Fallback WebGL2** | O *visibility buffer* pode ser em um *RGBA32F* onde os componentes são packeados manualmente; a leitura de índices pode ser feita via *textureBuffer* (GL_EXT_texture_buffer). O algoritmo de corte pode ser executado na CPU e enviar apenas draws. |

### O que **não** dá no navegador e por quê  

| Limitação | Motivo |
|-----------|--------|
| **Acesso direto a memória de vértices por triângulo (random access) em WebGL2** | WebGL2 não permite *shader storage buffers* de tamanho arbitrário; o acesso aleatório a índices de triângulo pode precisar de *texture buffers* que têm overhead e limites de tamanho (geralmente < 2 GB). |
| **Execução totalmente GPU‑driven da construção da DAG** | A criação da árvore de LOD (simplificação, agrupamento) requer algoritmos de colapso de arestas e avaliação de erro que são intensivos em memória e sincronização; não há suporte a *compute shaders* suficientemente poderoso em todos os navegadores (WebGPU ainda em fase de adoção). |
| **Streaming de dados de alta taxa (GB/s) em dispositivos móveis** | Conexões 4G/5G ou Wi‑Fi podem não sustentar o throughput necessário para carregar rapidamente grandes cortes de clusters; a latência de fetch pode gerar “pop‑in”. |
| **Precisão de profundidade em buffers de 16‑bit** | Em dispositivos móveis o *depth* costuma ser 16‑bit; empacotar `depth + instanceID + triangleID` pode exigir 32‑bit ou 64‑bit, o que não é suportado nativamente em todos os contextos WebGL2. |
| **Uso de 128‑tri‑clusters para rasterização em WebGL2** | WebGL2 não tem *draw indirect* com contagem de vértices por *draw*; seria necessário fazer múltiplos `drawElements` ou usar *instancing* com *baseVertex*, o que pode gerar overhead de chamadas de draw. |
| **Dependências explícitas (Quick‑VDR, Batched Multi‑Triangulation) que requerem buffers de tamanho fixo e 64‑bit indices** | Alguns navegadores ainda não suportam `GPUIndexFormat.uint32` em WebGPU ou `GL_UNSIGNED_INT` em WebGL2 para buffers muito grandes (> 2 ^ 31 triângulos). |

Em resumo, a ideia central do **visibility buffer** e da **clusterização/L​OD baseada em DAG** pode ser implementada no motor Three.js usando WebGPU como caminho principal, com um fallback simplificado em WebGL2 (menos eficiência, mas funcional). As partes que exigem processamento pesado de construção de DAG ou streaming de altíssima taxa precisarão ser feitas offline ou adaptadas para execução parcial na CPU.