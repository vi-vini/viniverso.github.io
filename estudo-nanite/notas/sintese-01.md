# Síntese – Nanite vs. Three.js MeshletDrawingPipeline vs. Nosso motor atual  

---

## 1️⃣ O pipeline do Nanite de ponta a ponta  

| # | Etapa (offline → runtime) | Principais operações | Dados produzidos |
|---|----------------------------|----------------------|-------------------|
| 1 | **Pré‑processamento offline** (CPU/Node) | • **Solda vértices** (hash FNV‑1a de posição + normal + UV) → elimina vértices duplicados.<br>• **Construção de LODs** (DAG) – 6 níveis por objeto, erro acumulado em unidades de objeto (‑ scale).<br>• **Clusterização**: agrupa 128 triângulos → *meshlet* (até 192 vértices por cluster).<br>• **Simplificação** de cada nível (meshoptimizer QEM, Permissive/Prune/Regularize).<br>• **Cálculo de bounds**: esfera + cone de normais por cluster. | • Buffers de vértices (intercalados vec4).<br>• Índices por cluster (inclui triângulos degenerados para completar 128).<br>• DAG de LOD (pai/filho, erro‑pixel, bounds).<br>• Tabelas de material por cluster. |
| 2 | **Upload / streaming inicial** (GPU‑resident) | • Copia de todos os buffers para um **GPU‑resident storage buffer** (WebGPU) ou VBO grande (WebGL2).<br>• Mantém “pages” de clusters em memória‑GPU; somente o **cut** (folhas ativas) está carregado. | • Estrutura de memória pronta para culling. |
| 3 | **Culling – fase 1 (HZB do frame anterior)** | • Renderiza **depth‑only** dos clusters que estavam visíveis no frame‑t‑1 (single DrawIndirect).<br>• Gera **Hierarchical Z‑Buffer** (mipmap da depth).<br>• Testa *bounds* de **todos** os clusters contra o HZB: frustum + AABB → *screen‑space* rect → seleção de *mip‑level* ≤ 4×4 px → teste de profundidade mínima. | • Lista de clusters **potencialmente visíveis** (indice indirect). |
| 4 | **Culling – fase 2 (HZB corrente)** | • Renderiza novamente *visibility buffer* apenas dos clusters que passaram na fase 1 (draw‑indirect).<br>• Constrói **novo HZB** a partir desse depth. | • VisBuffer (Depth | ClusterID | TriangleID) e HZB atualizado. |
| 5 | **Seleção de LOD no DAG (por cluster)** | • Cada cluster possui **ClusterError** e **ParentError** (screen‑space).<br>• Regra local:  <br> `if (ParentError > threshold && ClusterError ≤ threshold) → renderiza cluster`.<br>• Como o erro dos pais é ≥ erro dos filhos, o algoritmo produz um **cut** único sem percorrer todo o caminho da DAG. | • Conjunto final de clusters a rasterizar (LOD já escolhido). |
| 6 | **Rasterização HW / SW híbrida** | • **Clusters “large”** (edges > 32 px) → rasterização tradicional (vertex + fragment).<br>• **Clusters “small”** (micropolígonos) → **rasterizador por compute** (software) que testa cada pixel dentro do bounding‑box e grava em **UAV** usando **atomicMax 64‑bit** (depth + payload).<br>• Opcional *scan‑line* quando largura > 4 px. | • **Visibility Buffer** preenchido (Depth | ClusterID | TriangleID). |
| 7 | **Decode do Visibility Buffer** (material pass) | • Pixel shader lê o VisBuffer, recupera **indices** do triângulo (via SSBO ou texture buffer), reconstrói posições, UV, normal (inclui **derivadas analíticas** quando necessário).<br>• Busca **MaterialSlotID** → **MaterialID**. | • G‑Buffer (albedo, normal, roughness…) ou direto ao framebuffer. |
| 8 | **Shading** (deferred ou forward) | • Execução de shaders de material **sem** troca de shader por objeto (um draw‑call por material).<br>• **Material‑depth buffer** + **full‑screen tile‑mask** para evitar over‑draw de materiais. | • Imagem final. |

> **Resumo** – Nanite mantém **uma única GPU‑resident scene**, faz **culling em duas passes** com HZB, escolhe **LOD por cluster** em uma DAG, rasteriza **clusters** com HW ou SW, grava um **visibility buffer** e só então resolve os atributos e os materiais. Todo o fluxo é **GPU‑driven**; a CPU apenas gera requests de páginas e cuida do streaming de dados.  

---

## 2️⃣ Tabela comparativa  

| Característica | **Nanite (full)** | **Three.js MeshletDrawingPipeline** (MeshletGeometryUtils) | **Nosso motor atual** (Three.js WebGL2, sem LOD) |
|----------------|-------------------|-------------------------------------------------------------|---------------------------------------------------|
| **Unidade de LOD** | DAG de **clusters** (≤ 128 triângulos). LOD escolhido **por cluster**. | LOD **por objeto inteiro** (6 níveis discretos). | Nenhum LOD – apenas a malha exportada da Unity. |
| **Critério de erro** | **Screen‑space error** (≤ 1 px) acumulado nos nós da DAG; *ParentError* ≥ *ChildError*. | **Projeção de erro** do objeto inteiro (escala × target % de triângulos). | Não há critério; tudo renderizado. |
| **Culling** | 1️⃣ Depth‑only + HZB (frame‑t‑1) → 2️⃣ HZB atual → **cluster‑level** (frustum + cone + AABB). | Frustum culling por **meshlet** (bounds) + **cone culling** (normais) – tudo em **CPU/JS** antes de enviar ao GPU. | Frustum culling apenas em nível de **objeto** (Three.js Frustum). |
| **Rasterização** | **HW** para clusters grandes + **SW compute** para micropolígonos (atomic 64‑bit). | Rasteriza *todos* os meshlets com **vertex + fragment** (WebGPU ou WebGL2). | Rasterização tradicional (vertex + fragment) para cada objeto. |
| **Materiais** | **Visibility‑buffer decode** → material selecionado por **ClusterID/TriangleID**; **single draw‑call per material** (deferred). | Cada objeto tem seu próprio material; draw‑calls por meshlet (indireto). | Draw‑call por objeto; material change a cada objeto. |
| **Requisitos de API** | **WebGPU** (storage buffers, atomic 64‑bit, indirect draws) – **fallback WebGL2** muito limitado (sem compute, sem 64‑bit atomics). | **WebGPU** recomendado; pode rodar em **WebGL2** usando *buffer‑sub‑data* e *transform‑feedback* (mais overhead). | **WebGL2** (sem compute, sem indirect draws). |
| **Memória / Streaming** | **GPU‑resident scene** (todos os clusters em um único buffer). Só o **cut** ativo está carregado; **pages** de clusters são stream‑eados sob demanda (prioridade LOD‑error). | **Buffers únicos** (vértices, índices, bounds) carregados integralmente; **sem streaming** dinâmico. | Carrega cada mesh inteira como `BufferGeometry`; nada é virtualizado. |
| **Escala típica** | **Bilhões** de triângulos virtuais → rasteriza ~200 k clusters (≈ 2 % dos triângulos). | Até **milhões** de triângulos (dependendo da memória); culling por meshlet, mas ainda rasteriza triângulos do nível escolhido. | Até **milhões** de triângulos, mas tudo rasterizado (over‑draw alto). |
| **Overhead de CPU** | Muito baixo (culling e LOD na GPU). CPU só faz *page‑request* e *streaming* ocasional. | Médio – culling de meshlet feito em JS/Wasm antes de dispatch. | Alto – frustum e material handling por objeto em JS. |

---

## 3️⃣ Plano de evolução para o nosso motor (mobile‑first)

| Fase | Descrição | Ganho esperado (FPS / memória) | Necessidade de API / recursos |
|------|------------|--------------------------------|------------------------------|
| **0 – Baseline** | Motor atual (WebGL2, sem LOD). | Baseline – cenas grandes saturam CPU e GPU. | Nenhum. |
| **1 – Pré‑processamento offline (Meshoptimizer)** | • **Solda vértices** (hash FNV‑1a).<br>• **Clusterização** → meshlets de 64 triângulos (como MeshletGeometryUtils).<br>• **6 LOD por objeto** (mesmo esquema usado por three).<br>• Exporta arquivos binários (`.nanite.bin`). | Reduz ~30 % de vértices duplicados → menos bandwidth.<br>Clusters → culling mais eficiente → +5–10 FPS em cenas médias. | Apenas Node/wasm (offline). |
| **2 – Culling de meshlets em GPU (WebGPU)** | Implementar **GPU‑driven frustum + cone culling** via compute shader (similar ao Nanite, mas ainda *LOD por objeto*).<br>Use **indirect draw** para enviar apenas meshlets visíveis. | Diminui draw‑calls de milhares → +10–15 FPS em cenas com centenas de objetos.<br>Memória de índice reduzida. | **WebGPU** (compute, storage buffers, indirect draws). |
| **3 – LOD por objeto + HZB** | Acrescentar **Hierarchical Z‑Buffer** (mipmap da depth do frame‑t‑1).<br>Teste de **cluster‑level** (meshlet) contra HZB antes do segundo pass. | Elimina clusters totalmente ocluídos → +15–20 FPS em cenas densas.<br>Reduz over‑draw em ~30 %. | WebGPU (render‑to‑texture + generateMipmap) ou WebGL2 (ping‑pong + `glGenerateMipmap` em depth texture). |
| **4 – LOD por cluster (DAG)** | Gerar **DAG de clusters** offline (6 níveis).<br>Na GPU, escolha LOD **por cluster** usando a regra `ParentError > thr && ClusterError ≤ thr`. | Reduz drasticamente triângulos rasterizados (ex.: 25 M → 200 k clusters) → +30–40 FPS em telas 4K e > 10 M triângulos. | **WebGPU** obrigatório (storage buffers, atomic ops, indirect draws). |
| **5 – Rasterização híbrida HW/SW** | Implementar **compute‑shader rasterizer** para micropolígonos (triangles < 32 px) com *atomicMax 64‑bit*; clusters grandes continuam HW. | Ganho de até **3×** na rasterização de micropolígonos (ver notas). Útil em cenas de foliage ou terrenos muito detalhados. | WebGPU + suporte a **64‑bit atomics** (pelo menos nas GPUs desktop; em mobile pode cair back‑to‑HW). |
| **6 – Visibility‑buffer + material‑tile culling** | Primeiro pass gera **VisBuffer** (Depth | ClusterID | TriID).<br>Segundo pass decodifica e faz **material‑depth buffer** + **tile mask** (8×4 ou 64×64). | Elimina over‑draw de materiais → +5–10 FPS adicionais, reduz consumo de memória de G‑buffer. | WebGPU (imageStore, storage textures). |
| **7 – Virtual Shadow Maps (VSM) + many‑lights** | Página‑a‑página de shadow maps (128 × 128 texels) usando o mesmo **page‑request** do geometry. | Permite 10‑20 luzes dinâmicas sem aumento linear de custo de sombra. | WebGPU (bindless textures / texture arrays). |

> **Estratégia** – Começar pelas fases 1 e 2 (já viáveis em WebGL2/wasm) para obter ganhos imediatos sem exigir WebGPU. Só avançar para 3 – 7 quando a base estiver estável e o alvo for hardware com suporte a WebGPU (desktop + high‑end mobile).  

---

## 4️⃣ Dúvidas em aberto (pontos que as notas não esclarecem)

| Pergunta | Onde investigar / confirmar |
|----------|----------------------------|
| **Qual o tamanho máximo permitido para um *storage buffer* em WebGPU nos navegadores móveis?** | Documentação do spec WebGPU + testes em dispositivos Android/iOS (Chrome/Edge/ Safari). |
| **Como o Nanite trata **material‑mask / translucência**?** As notas falam apenas de materiais opacos; precisamos saber se há caminho “deferred‑mask”. | PDF § 92‑109 (Material culling) e código fonte de UE5 (se disponível). |
| **Qual a latência típica de um “page request” de cluster (GPU → CPU → I/O) no pipeline de streaming?** | Medir em um protótipo: usar `GPUQueue.onSubmittedWorkDone` + fetch de binário pequeno. |
| **Os atomics de 64 bits são realmente suportados nas GPUs móveis atuais (Adreno, Mali, Apple‑GPU)?** | Testes de `atomicMax<u64>` em navegadores que já implementam WebGPU (Chrome 124+, Safari 17). |
| **Como a “cone de normal” é codificada (float vs packed) e usada no culling?** | Ver detalhes no slide § 4 (Cluster bounds) ou no código de Nanite (UE5). |
| **Existe um formato de “meshlet visibility buffer” já padronizado (ex.: `R32Uint` | `R32Uint`)?** | Examinar `MeshletDrawingPipeline` de three.js e compará‑lo com o layout de Nanite (Depth | ClusterID | TriID). |
| **Qual o overhead de “thread‑persistent BVH traversal” em dispositivos de baixa potência?** | Slides § 10‑11 (Thread persistent) dão % de ganho, mas não números absolutos; precisamos de benchmark real. |
| **O algoritmo de “generalized triangle strip” (5 bits/tri) pode ser implementado em WGSL?** | Ver se WGSL tem `bitfieldExtract`, `popcount` e `findMSB` – necessário para O(1) decode. |
| **Como o Nanite garante que o *cut* de streaming nunca cria fissuras ao combinar diferentes LODs?** | Ver detalhamento da “alternância de grupos de borda” (slides § 7‑9) e se há requisitos adicionais de alinhamento de vértices. |
| **Qual a estratégia de fallback quando a página de cluster não chega a tempo (frame drop)?** | Slides § 14 (Streaming cut) falam de “evict low‑priority”; precisamos de política de substituição (LRU, cost‑based). |

> **Ação recomendada:** montar uma planilha de experimentos para responder cada item acima antes de avançar para as fases 4‑7.  

---  

**Conclusão:**  
Com base nas notas, a diferença fundamental entre Nanite e o pipeline atual do three.js está na granularidade da LOD (cluster‑level vs. objeto‑level) e na execução quase totalmente *GPU‑driven* (culling, LOD, rasterização, visibility‑buffer). Implementar progressivamente as técnicas de Nanite — começando por meshlet clustering e culling GPU, depois HZB, DAG de LOD e rasterização híbrida — pode transformar o nosso motor WebGL2 em um renderizador capaz de lidar com cenas de “metaverso” (terreno 12 × 128², meshes gigantes) mesmo em dispositivos móveis, contanto que o suporte a WebGPU esteja disponível para as fases mais avançadas.