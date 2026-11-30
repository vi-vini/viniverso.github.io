## Páginas 60‑75: resumo  

1. **Pré‑filtragem ainda é trabalho futuro** – ainda não há solução prática para filtrar BxDFs nem para lidar com triângulos de tamanho não‑uniforme (problemas de “footprint” assimétrico).  
2. **Visibilidade parcial (sub‑pixel coverage)** – a ideia é representar recursos abaixo do pixel como dados volumétricos (super‑pixel + sub‑pixel volumétrico) e usar técnicas como stochastic rendering, ray‑march, point‑scatter ou OIT.  
3. **Hierarquia de clusters (DAG)** – o modelo offline gera dois conjuntos de clusters com o mesmo “boundary” mas diferentes contagens de triângulos (ex.: 16 vs 8 triângulos). Eles são intercambiáveis sem fissuras.  
4. **Seleção de LOD em tempo de execução** – a decisão de LOD é baseada no **LOD error** projetado ao espaço da tela (distância + distorção angular) e comparado a um limiar de erro (≈ 1 pixel).  
5. **Corte da DAG totalmente local** – um cluster é desenhado quando:  
   * erro do pai > limiar **e**  
   * erro do próprio cluster ≤ limiar.  
   Essa regra permite avaliação em paralelo, sem percorrer todo o caminho da DAG.  
6. **Monotonicidade do erro** – para garantir um único “cut” a hierarquia offline força o erro do pai a ser ≥ o erro do filho (ajustando bounds e erro armazenado).  
7. **Transição de LOD sem “pop”** – se o erro máximo for < 1 pixel, a diferença é imperceptível; o **Temporal Anti‑Aliasing (TAA)** suaviza a troca, dispensando geomorphing ou cross‑fade.  
8. **Problema de ângulo de superfície** – o erro de cluster é escalar no espaço do objeto e não considera a orientação da superfície, o que pode causar over‑tessellation em ângulos rasos; a solução exigiria LOD anisotrópico, que não está disponível na seleção de clusters.  
9. **Culling hierárquico baseado em ParentError** – um BVH‑8 (8 filhos por nó) é construído usando o **ParentError** como critério de bound; nós cujos pais já satisfazem o limiar são descartados imediatamente.  
10. **Thread persistente para travessia BVH** – em vez de múltiplas dispatches sincronizadas por nível, usa‑se uma fila de trabalho (MPMC) com um único dispatch que processa nós e clusters em paralelo, reduzindo o overhead em ~25 % (dependente da GPU).  
11. **Occlusion culling em dois passes com HZB** – utiliza‑se o **Hierarchical Z‑Buffer (HZB)** da frame anterior para testar a visibilidade dos clusters selecionados, depois reconstrói‑se o HZB atual e re‑testa os clusters que estavam ocluídos.  

---

## Algoritmos e números  

| Algoritmo / Etapa | Descrição (passo a passo) | Dados / Limites citados |
|-------------------|---------------------------|------------------------|
| **Seleção de LOD (local)** | 1. Para cada cluster, ler `ClusterError` e `ParentError`. <br>2. Se `ParentError > threshold` **e** `ClusterError ≤ threshold` → marcar para renderizar. <br>3. Caso contrário, descartar. | Erro projetado ao espaço‑tela; limiar ≈ 1 pixel. |
| **Forçar monotonicidade** (offline) | 1. Percorrer a DAG de folhas ao raiz. <br>2. Para cada nó, garantir que `Error(parent) = max(Error(parent), Error(child))`. <br>3. Ajustar bounds do pai para abranger bounds dos filhos. | Nenhum número específico; apenas garante erro não decrescente. |
| **BVH‑8 para culling** | 1. Construir BVH onde cada nó interno guarda `max(ParentError)` dos 8 filhos. <br>2. Traversar BVH no shader: se `ParentError ≤ threshold` → cull inteiro do nó. | Fan‑out = 8; usa “ParentError” como critério de bound. |
| **Thread persistente (job‑queue)** | 1. Iniciar um dispatch com N grupos de threads (N ≈ número de warps que preenchem a GPU). <br>2. Cada thread tenta `dequeue` de fila de nós. <br>3. Avalia teste de LOD; se passar, `enqueue` filhos. <br>4. Quando fila de nós vazia, passa a fila de clusters (batches de 64). | Redução de 10‑60 % do tempo de culling; tipicamente ~25 % ganho. |
| **Two‑pass Occlusion culling** | 1. Primeiro pass: testar clusters atuais contra HZB da frame anterior (usando transformações anteriores). <br>2. Renderizar os que passarem, armazenar HZB parcial. <br>3. Construir HZB completo da depth atual. <br>4. Segundo pass: testar clusters marcados como ocluídos contra o novo HZB e renderizar os que agora são visíveis. | Utiliza **HZB** + **visibility buffer**; não há contagem de triângulos específica. |
| **Cluster size (exemplo)** | Cada cluster contém até **16 triângulos** (versão alta) ou **8 triângulos** (versão baixa) para permitir troca sem fissuras. | 16 → 8 triângulos por cluster, mantendo mesmo boundary. |

---

## Aplicável ao nosso motor Three.js  

### O que dá para usar no navegador  

| Técnica | Como adaptar | Restrições / Comentários |
|---------|--------------|--------------------------|
| **Clusters + DAG pré‑processado** | Gerar offline (Node.js ou ferramenta de asset pipeline) arquivos JSON/GLB contendo: lista de clusters, `ClusterError`, `ParentError`, bounds e índices de triângulos. Carregar como buffers de vertex/indice em WebGPU ou WebGL2. | O tamanho dos buffers deve ser compatível com limites de memória móvel; compressão (e.g., Draco) pode ser necessária. |
| **Seleção de LOD local (threshold ≈ 1 pixel)** | No shader de compute (WebGPU) ou em um pass de culling em JavaScript (WebGL2), ler os erros e decidir renderizar ou descartar. | WebGPU permite buffers de leitura aleatória; em WebGL2 pode ser necessário usar *transform feedback* ou *texture buffers* para o mesmo efeito. |
| **BVH‑8 baseado em ParentError** | Construir BVH no pipeline de asset (CPU) e enviá‑lo como estrutura de nós (arrays de 8 filhos, bounds, ParentError). O shader de culling percorre o BVH usando a fila persistente (WebGPU) ou múltiplas dispatches (WebGL2). | WebGL2 não tem dispatch indireto; seria preciso simular com *gl_DrawArraysInstanced* e *atomic counters*. |
| **Thread persistente (job‑queue)** | Em WebGPU: criar um *storage buffer* como fila circular; o shader de compute executa o loop “while (queue not empty)”. Em WebGL2: não há suporte direto; poderia ser emulado com *ping‑pong* de buffers e múltiplas passes, porém com mais overhead. | Persistente threads dependem de garantias de scheduling que ainda não são especificadas em WebGPU (mas já funcionam em GPUs atuais). |
| **Two‑pass occlusion culling com HZB** | Gerar HZB a cada frame usando *render to texture* com mip‑map automático (WebGPU) ou *glGenerateMipmap* (WebGL2). Comparar bounds dos clusters contra HZB da frame anterior (armazenado em texture). | Requer duas passagens de rasterização; pode ser caro em dispositivos móveis, mas ainda factível se o número de clusters for moderado. |
| **TAA para suavizar pops** | Implementar TAA padrão (reproject + blend) em post‑process; garante que trocas de LOD < 1 pixel não causem “pop”. | Necessita de histórico de frame (textures) – já comum em pipelines WebGPU/WebGL2. |

### O que **não** dá ou é problemático  

| Limitação | Motivo |
|-----------|--------|
| **Pré‑filtragem de BxDF / normal distribution** | Ainda é “future work” nos slides; não há algoritmo pronto, logo não pode ser implementado sem pesquisa adicional. |
| **LOD anisotrópico baseado em ângulo de superfície** | A seleção de clusters é projetada como isotrópica; adaptar anisotropia exigiria nova estrutura de dados (não prevista). |
| **Spawn de threads dinamicamente a partir de compute** | WebGPU/HLSL/GLSL não suportam criação de novos grupos de threads dentro de um dispatch; só é possível reutilizar threads (persistent). |
| **DispatchIndirect com sincronização garantida** | WebGL2 não tem *dispatch indirect* nem sincronização de nível de shader; precisaria de fallback baseado em múltiplas draw calls e *gl_FragDepth* tricks, aumentando a latência. |
| **Grande profundidade de BVH em dispositivos móveis** | O algoritmo de fila persistente assume que há trabalho suficiente para encher a GPU; em mobiles com poucos cores de compute pode ficar sub‑utilizado, levando a desempenho irregular. |
| **Streaming de clusters em tempo real** | Os slides assumem que todos os clusters relevantes já estão na memória; streaming dinâmico (necessário em dispositivos com pouca RAM) exigiria gerenciamento adicional não coberto. |

Em resumo, a maior parte da pipeline de Nanite descrita (clusters, DAG, seleção de LOD local, BVH‑8, culling por ParentError, thread persistente e HZB) pode ser transliterada para um motor Three.js usando WebGPU (preferencialmente) ou WebGL2 com algumas adaptações. As partes ainda em pesquisa (pré‑filtragem de materiais, anisotropia de LOD) e as dependências de APIs não‑expostas (dispatch indirect, spawn de threads) deverão ser deixadas de lado ou substituídas por soluções mais simples no contexto de navegadores.