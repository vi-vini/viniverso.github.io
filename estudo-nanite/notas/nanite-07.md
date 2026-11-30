## Páginas 110‑126: resumo  

1. **Pipeline de Nanite** – o fluxo “Cull → Rasterize” gera um *visibility buffer* (VisBuffer) totalmente na GPU, com custo de ~2,5 ms para culling + rasterização e ~2 ms para transformar o VisBuffer em G‑Buffer.  
2. **Culling hierárquico** – usa *HZB* (hierarchical Z‑buffer) para descartar clusters que não contribuem para a imagem, reduzindo drasticamente o número de triângulos rasterizados.  
3. **Virtual Shadow Maps (VSM)** – sombras são renderizadas em mapas virtuais de até 16 k × 16 k, particionados em *pages* de 128 × 128 texels; apenas as páginas realmente visíveis são alocadas e rasterizadas.  
4. **LOD baseado em erro de pixel** – tanto para a vista primária quanto para sombras, Nanite escolhe o nível de detalhe (LOD) que garante ≤ 1 pixel de erro (às vezes com viés de 2 pixels para sombras).  
5. **Multiview rendering** – a pipeline pode receber um array de vistas (uma por luz, por mip‑level, etc.) e processar todas simultaneamente, reduzindo a sobrecarga de disparos múltiplos.  
6. **Streaming de geometria virtualizada** – a cena é organizada em um *DAG* de clusters; cada cluster tem ~16 triângulos (≈ 2 KB). Os grupos de clusters são armazenados em *pages* fixas (ex.: 128 KB) para evitar fragmentação.  
7. **Corte de streaming (streaming cut)** – a GPU solicita páginas necessárias; a CPU garante que o corte seja sempre um “cut” válido do DAG, evitando fissuras (cracks).  
8. **Granularidade de streaming** – o menor bloco transmitido são grupos de clusters (8‑32 clusters), mas as páginas são preenchidas a nível de cluster para reduzir slack a ~1 %.  
9. **Cache de sombras** – como a maioria das luzes e geometria que projeta sombras são estáticas, as páginas de VSM podem ser reutilizadas entre frames, limitando a atualização a regiões móveis.  
10. **Limitações de ray‑tracing** – APIs DXR atuais não suportam a lógica de LOD complexa, formatos de triângulo customizados e atualizações parciais de BVH, por isso Nanite opta por solução rasterizada para sombras.  

---

## Algoritmos e números  

| Item | Detalhe |
|------|---------|
| **VisBuffer build** | 2,5 ms total (GPU‑only) para culling + rasterização de cena inteira (≈ 1400 p → upsample 4K). |
| **G‑Buffer pass** | ~2 ms, 1 draw call por material, pequeno custo de CPU. |
| **HZB test** | Usado tanto no culling principal quanto na seleção de páginas de sombra. |
| **Shadow map virtual** | 16 k × 16 k texels por luz; *page size* = 128 × 128 texels; *page table* = 128 × 128 entries (com mips). |
| **Page allocation** | Só as páginas marcadas como “needed” são alocadas; caching evita re‑renderização de áreas estáticas. |
| **Cluster size** | ~16 triângulos ≈ 2 KB de dados (vértices + atributos). |
| **Grupo de clusters** | 8‑32 clusters por grupo; grupo ocupa até ~64 KB (2 KB × 32). |
| **Página fixa** | 128 KB (exemplo), com slack médio ≈ 1 % quando preenchida a nível de cluster. |
| **LOD error** | 1 pixel de erro para vista primária; viés de ~2 pixels para sombras (para compensar múltiplas luzes). |
| **Multiview factor** | Até 100× de speed‑up quando se renderiza todas as sombras em um único dispatch multiview. |
| **Shadow cost scaling** | Custo ≈ Num pixels × Num lights, não depende da complexidade da cena. |
| **Streaming cut** | Metadados do DAG (tiny) permanecem sempre residentes na GPU. |
| **Cache de sombra** | Atualiza apenas páginas onde a geometria ou o frustum se moveram. |

*Algoritmo de seleção de páginas de sombra (simplificado)*  

1. Para cada pixel da tela → 2. Para cada luz que afeta o pixel → 3. Projetar a posição para o espaço da sombra → 4. Escolher mip‑level onde **1 texel = 1 pixel** → 5. Marcar a página (128 × 128) correspondente no *page mask*.  

*Algoritmo de culling de clusters*  

1. Testar bounding‑box do cluster contra HZB → 2. Testar overlap contra *needed‑pages mask* (para sombras) → 3. Se falhar, descartar; caso contrário, emitir cluster (HW) ou instância (SW) para rasterizador.  

---

## Aplicável ao nosso motor Three.js  

### O que dá para usar no navegador  

| Técnica | Como implementar (WebGPU / WebGL2) | Comentário |
|---------|-------------------------------------|------------|
| **Visibility Buffer + HZB culling** | Criar um *depth‑only* pass que gera um HZB via mip‑map de profundidade (WebGPU `generateMipmaps` ou shader manual). Usar esse HZB em compute shaders para testar bounding‑boxes de clusters. | Necessita compute shaders; disponível em WebGPU; pode ser emulado em WebGL2 com ping‑pong render targets. |
| **Virtual Shadow Maps (pages + page table)** | Reservar uma textura grande (ex.: 16 k) como *virtual* e armazenar um *page table* em um buffer. Cada frame, marcar páginas necessárias e atualizar apenas as regiões via `copyBufferToTexture`. | WebGPU suporta *sparse textures* ainda experimental; em WebGL2 precisaríamos simular com atlas de tiles e shaders que descartam writes fora das páginas. |
| **Multiview rendering** | WebGPU tem *render pass descriptor* com múltiplas *colorAttachments*; podemos usar um array de `view`s (por luz) e disparar um único `draw` com `viewIndex` como push constant. | Em WebGL2 seria mais custoso (múltiplas passes), mas ainda factível com *instancing* e *layered rendering* (EXT_multiview). |
| **LOD por erro de pixel** | Calcular a métrica de erro (screen‑space error) em um compute shader e escolher entre LODs armazenados em buffers de índices. | O cálculo de erro é simples e pode ser feito em CPU ou GPU; a troca de LOD requer que tenhamos versões pré‑processadas dos clusters. |
| **Streaming de clusters (DAG + pages)** | Manter o DAG em buffers de GPU; ao detectar falta de página, enviar requisição ao worker thread (JavaScript) que carrega dados via `fetch` e preenche a *GPU buffer* (`queue.writeBuffer`). | Viável em WebGPU; em WebGL2 pode usar *pixel buffer objects* (PBO) para upload assíncrono. |
| **Cache de sombras** | Persistir as páginas de VSM entre frames em uma textura de uso geral; usar flags de validade para reutilizar. | Funciona tanto em WebGPU quanto em WebGL2 (com `gl.TEXTURE_2D_ARRAY`). |

### O que NÃO dá (ou é muito limitado)  

| Limitação | Por quê |
|-----------|----------|
| **Sparse/virtual textures nativas** | WebGPU ainda não expõe APIs de *sparse binding* (ex.: `VK_EXT_sparse_binding`). Em WebGL2 não há suporte direto, exigindo emulação que aumenta overhead. |
| **Hardware‑accelerated atomic UAV writes em rasterização** | WebGPU permite atomics em storage buffers, mas não em textures de escrita simultânea em múltiplas páginas sem sincronização explícita; pode degradar performance. |
| **Ray‑tracing (DXR) substituto** | WebGPU ainda não tem ray‑tracing (até 2026); portanto a abordagem rasterizada de sombras é a única viável. |
| **Dispatch indirect dependente de múltiplas passes** | Em WebGL2 não há *indirect compute*; precisaríamos gerar buffers de comandos na CPU, o que adiciona latência. |
| **Granularidade de 16 k × 16 k shadow maps** | Texturas tão grandes podem exceder limites de tamanho de textura em GPUs móveis (geralmente 8 k). Seria necessário dividir em tiles menores, complicando o page table. |
| **Culling de clusters via HZB + page‑mask em um único shader** | Em WebGL2 a complexidade do shader pode ultrapassar limites de instruções; seria preciso dividir em múltiplos passes. |
| **Streaming cut garantido sem cracks** | Manter a invariância de “cut” do DAG requer sincronização cuidadosa entre CPU e GPU; em JavaScript a latência de I/O pode causar pop‑in perceptível se não houver pre‑fetch agressivo. |

Em resumo, grande parte da arquitetura de Nanite – culling hierárquico, LOD por erro de pixel, e a ideia de virtual shadow maps – pode ser adaptada ao Three.js usando WebGPU (com fallback para WebGL2 quando necessário). As partes que dependem de recursos de hardware ainda ausentes nos navegadores (sparse textures, ray‑tracing, atomics em textures) precisarão de soluções de contorno ou de simplificação.