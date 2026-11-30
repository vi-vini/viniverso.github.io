## Páginas 76‑91: resumo  

1. **Fluxo de culling em duas passagens** – A primeira passada avalia a oclusão usando o HZB (Hierarchical Z‑Buffer) do *frame* anterior; a segunda passagem limpa as regiões des‑ocultadas (tiny fraction of the main pass).  
2. **Culling único para frustum/LOD** – Frustum culling e LOD (Level‑of‑Detail) são calculados apenas na primeira passagem; não precisam ser repetidos na segunda.  
3. **Hierarquia de clusters** – Instâncias são filtradas primeiro (GPUScene), depois um *hierarchical cluster culling* (DAG) produz clusters visíveis que já contêm LOD e teste de visibilidade.  
4. **Construção do HZB** – Os clusters visíveis são rasterizados para um *visibility buffer*; a partir dele constrói‑se o HZB do frame corrente.  
5. **Reteste com HZB corrente** – Todas as etapas de culling são repetidas usando o HZB recém‑gerado e as transformações do frame atual, para refinar a visibilidade.  
6. **Pixel‑scale detail** – Para evitar perda perceptual, os triângulos devem ser do tamanho de um pixel; triângulos maiores não podem representar detalhes de tamanho pixel‑scale.  
7. **Problema dos “tiny triangles”** – Rasterizadores HW são otimizados para macro‑tiles e micro‑tiles (4×4) e processam poucos triângulos por ciclo; triângulos muito pequenos geram overhead enorme.  
8. **Rasterização por software** – Uma rasterização baseada em software (SW) pode ser até **3× mais rápida** que a implementação HW mais otimizada (primitive/mesh shader) para micropolígonos.  
9. **Estratégia de rasterização híbrida** – Clusters com triângulos pequenos são rasterizados por SW; clusters com triângulos grandes utilizam o rasterizador HW, ambos escrevendo em um *UAV* (visibility buffer) via *64‑bit atomics* (InterlockedMax).  
10. **Scan‑line rasterizer opcional** – Quando o número de pixels a percorrer em um triângulo ultrapassa ~4, troca‑se para um algoritmo de scan‑line que resolve o intervalo X que passa no teste de cobertura, reduzindo iterações desnecessárias.  

---

## Algoritmos e números  

| Etapa | Detalhes / Limites |
|------|-------------------|
| **Cluster size** | 128 triângulos por cluster (tamanho de *threadgroup* = 128). |
| **Vertex processing** | 1 thread por vértice → transforma posição → armazena em *group‑shared* memory; suporta até 256 vértices por cluster (2 loops de 128). |
| **Triângulo processing** | 1 thread por triângulo → lê índices, posições transformadas, calcula equações de borda, gradientes de profundidade e retângulo delimitador. |
| **Rasterização SW** | Loop interno testa cada pixel dentro do retângulo: `if (min3(CX0, CX1, CX2) >= 0) WritePixel(...)`. |
| **Atomic depth test** | Usa `InterlockedMax` em um buffer 64‑bit: bits altos = profundidade, bits baixos = payload (cluster‑index + tri‑index ≤ 34 bits). |
| **Threshold para SW vs HW** | Triângulos com arestas < 32 pixels → rasterização SW; maiores → rasterização HW. |
| **Scan‑line fallback** | Se a largura X do triângulo > 4 pixels, resolve intervalo X usando `InvEdge012 = rcp(Edge012)` e itera apenas sobre pixels cobertos. |
| **Performance claim** | SW rasterizer 3× mais rápido que a melhor implementação de *primitive shader*; ganho ainda maior em casos de micropolígonos puros. |

---

## Aplicável ao nosso motor Three.js  

### O que dá para usar no navegador  

| Possibilidade | Como implementar (WebGPU / WebGL2) |
|---------------|-------------------------------------|
| **Culling hierárquico (frustum + LOD + HZB)** | Construir um *GPUScene* em JavaScript; gerar um HZB via *compute pass* (WebGPU) ou *render‑to‑texture* (WebGL2) usando mip‑maps de profundidade. |
| **Clusterização de meshes** | Dividir meshes em clusters de ~128 triângulos (ou menos) no loader; armazenar índices por cluster em buffers de GPU. |
| **Rasterização por software em compute shaders** | Em WebGPU, criar um *compute shader* que execute o algoritmo descrito (transformação de vértices, rasterização de triângulos, atomic writes em um buffer 64‑bit). |
| **Uso de 64‑bit atomics** | WebGPU expõe `atomicMax` em buffers `uint64_t` (via `atomic<u64>`). Em WebGL2 não há atomics de 64 bits; seria necessário emular com duas operações de 32 bits (menos eficiente). |
| **Hybrid SW/HW rasterization** | Para clusters grandes, emitir *draw calls* normais (vertex + fragment shaders) e ainda usar o mesmo *visibility buffer* via `imageAtomicMax` (WebGPU). |
| **Scan‑line fallback** | Implementar a variante de scan‑line dentro do mesmo compute shader; a escolha pode ser feita dinamicamente por cluster (ex.: se `maxEdgeLength > 32`). |

### O que **não** dá e por quê  

| Limitação | Motivo |
|-----------|--------|
| **Atomics 64 bits em WebGL2** | WebGL2 só suporta atomics de 32 bits em `shader storage buffers`; o algoritmo depende de depth+payload num único 64‑bit para `InterlockedMax`. |
| **Performance de compute shaders em dispositivos móveis** | GPUs móveis ainda têm baixa capacidade de *threadgroup* (máx. 64‑128 threads) e throughput de atomics limitado; o ganho de 3× pode não se materializar. |
| **Uso intensivo de memória compartilhada (group‑shared)** | WebGPU permite `workgroup` memory, mas o tamanho máximo varia muito em celulares (geralmente ≤ 32 KB); clusters com 256 vértices podem ultrapassar esse limite. |
| **Rasterização HW híbrida com mesmo buffer** | Em WebGL2 não há suporte a UAVs de escrita arbitrária em buffers de cor/depth; seria necessário usar *render‑to‑texture* seguido de *blit* ou *read‑back*, o que quebra a estratégia de escrita simultânea. |
| **Construção de HZB em tempo real** | Requer múltiplas passagens de down‑sampling da profundidade; em WebGL2 isso implica render‑to‑texture + `glGenerateMipmap`, que pode ser caro em telas de alta resolução em mobiles. |
| **Precisão de 64‑bit float para profundidade** | O algoritmo usa depth nos bits altos de um inteiro; em WebGPU o tipo `float64` ainda não é universal; será preciso mapear a profundidade para 32‑bits, reduzindo a resolução de teste de profundidade. |

Em resumo, a maioria das ideias (culling hierárquico, clusterização, rasterização por compute shader com atomics) pode ser prototipada em WebGPU e, em menor escala, em WebGL2 (com adaptações). As partes que exigem atomics de 64 bits, grande memória de *workgroup* e escrita simultânea em buffers de visibilidade são desafios para dispositivos móveis e podem precisar de fallback ou simplificação.