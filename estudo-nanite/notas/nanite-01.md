## Páginas 1‑22: resumo
1. **Objetivo da Nanite** – virtualizar a geometria como se faz com texturas (virtual texturing), eliminando orçamentos de polígonos, draw calls e memória, permitindo usar arte de qualidade cinematográfica sem perda visual.  
2. **Diferença fundamental** – ao contrário de texturas, a geometria impacta diretamente o custo de rasterização e não pode ser filtrada trivialmente.  
3. **Abordagens descartadas** – voxelização (SDF), superfícies de subdivisão e mapas de deslocamento foram analisados, mas apresentam problemas de tamanho de dado, perda de detalhes de hard‑surface, incapacidade de preservar UVs e complexidade de animação.  
4. **Ponto‑base** – descartado porque exige preenchimento de furos e conectividade explícita (índice) para evitar overdraw.  
5. **Triângulos como base** – a solução final usa apenas triângulos; eles continuam o “fundamento da CG” por serem universalmente suportados e de alta qualidade.  
6. **Pipeline GPU‑driven** – o motor mantém a cena inteira em memória de vídeo (retained mode), atualizando apenas o que mudou; todos os vértices/índices são armazenados em um único grande buffer.  
7. **Cluster culling** – triângulos são agrupados em *clusters* (ex.: 128 triângulos por cluster) e cada cluster tem dados de bound (AABB ou OBB) para culling de frustum e occlusion.  
8. **Occlusion culling com HZB** – utiliza um *Hierarchical Z‑Buffer* (HZB); calcula‑se o retângulo de tela do bound, escolhe‑se o mip‑level onde ele cabe em ≤ 4 × 4 px e testa‑se contra a camada de profundidade.  
9. **Two‑pass occlusion** – primeiro desenha‑se tudo que estava visível no frame anterior, gera‑se o HZB, depois testa‑se a nova geometria contra ele; garante culling conservativo na maioria dos casos.  
10. **Separação de visibilidade e material** – busca‑se decoupler a etapa de visibilidade (depth raster) da avaliação de material (shaders), evitando troca de shaders, overdraw e ineficiências de pixel quads; opções consideradas foram REYES, shading em espaço de textura e *deferred materials*.

---

## Algoritmos e números
- **Cluster size**: tipicamente **128 triângulos por cluster** (valor usado nos slides como exemplo).  
- **Culling de clusters**  
  1. Para cada cluster, computar bound (AABB).  
  2. Testar bound contra frustum.  
  3. Se passar, projetar bound ao plano da tela, obter retângulo de cobertura.  
  4. Selecionar mip‑level do HZB onde o retângulo ≤ 4 × 4 px.  
  5. Testar profundidade mínima do bound contra o HZB naquele mip.  
  6. Descarta‑se o cluster se estiver ocluído.  
- **Two‑pass occlusion**  
  1. Renderizar todos os objetos que estavam visíveis no frame anterior (depth only).  
  2. Construir HZB a partir desse depth.  
  3. Renderizar apenas os objetos novos que passaram no teste de HZB.  
- **Retained mode** – todos os buffers de vértices/índices são alocados em um único *GPU‑resident* buffer; atualizações são feitas via *partial uploads* (sub‑resource updates) apenas nas regiões que mudaram.  
- **DrawIndirect** – quando só o depth é necessário, toda a cena pode ser desenhada com um único `DrawIndirect` após o culling de clusters.  

---

## Aplicável ao nosso motor Three.js
### O que dá para usar no navegador
| Funcionalidade | Como implementar (WebGPU / fallback WebGL2) |
|----------------|--------------------------------------------|
| **Retained scene buffer** | Em WebGPU, criar um `GPUBuffer` grande (storage) contendo todos os vértices/índices; em WebGL2, usar *Vertex Array Objects* (VAOs) combinados com *buffer sub‑data* para atualizações parciais. |
| **Cluster culling** | Gerar clusters offline (por exemplo, 128 triângulos) e armazenar seus AABBs em um buffer de *uniforms* ou *storage*. No shader de culling (compute shader em WebGPU ou *transform feedback* em WebGL2) descartar clusters e escrever índices visíveis em um *indirect draw buffer*. |
| **HZB occlusion** | Construir a pirâmide de profundidade (mip‑maps) em um texture 2D de profundidade; WebGPU tem `generateMipmap` ou pode ser feita manualmente via compute shader; em WebGL2 usar `glGenerateMipmap` no depth texture (extensão `WEBGL_depth_texture`). |
| **Two‑pass occlusion** | Primeiro render pass: depth‑only do buffer de visíveis do frame anterior; segundo pass: culling contra HZB e renderização dos novos clusters. Ambos possíveis em WebGPU (render passes separados) e em WebGL2 (framebuffer com depth attachment). |
| **DrawIndirect** | WebGPU suporta `drawIndirect`; em WebGL2, usar extensão `WEBGL_multi_draw` ou fallback a múltiplas chamadas `drawElementsInstanced`. |
| **Separação de visibilidade e material** | Utilizar *deferred shading* (G‑buffer) já é viável em WebGPU; em WebGL2 pode‑se usar *multiple render targets* (MRT) via `EXT_draw_buffers`. |

### O que NÃO dá (ou tem restrições) no navegador
- **Compute shaders em WebGL2** – não há suporte nativo; seria necessário emular culling via *vertex shader* tricks ou *transform feedback*, o que limita a complexidade e performance.  
- **Storage buffers ilimitados** – WebGPU tem limites de tamanho de buffer (dependendo do dispositivo, tipicamente algumas centenas de MB). Em celulares de baixo‑end pode ser insuficiente para armazenar toda a cena Nanite em um único buffer.  
- **HZB geração em tempo real** – criar a pirâmide de profundidade a cada frame pode ser custoso em GPUs móveis; pode ser necessário reduzir a frequência (a cada 2‑3 frames) ou usar resoluções menores.  
- **DrawIndirect sem extensão** – em WebGL2 sem `WEBGL_multi_draw` ou `ANGLE_instanced_arrays`, cada cluster visível exigirá uma chamada de desenho, o que aumenta overhead.  
- **Large clusters** – o número ideal de triângulos por cluster (128) pode precisar ser ajustado para GPUs móveis que têm menor capacidade de threads de compute.  
- **Memória persistente** – navegadores podem liberar buffers não referenciados; é preciso manter referências JavaScript para evitar coleta prematura.  

Em resumo, a maioria dos conceitos de Nanite (culling por clusters, HZB, two‑pass occlusion e retenção de cena) pode ser adaptada a Three.js usando WebGPU; em WebGL2 será necessário contornar a falta de compute shaders e indirect draws com técnicas de fallback que sacrificam um pouco de desempenho, mas ainda permitem renderizar milhões de triângulos em dispositivos móveis quando bem afinados.