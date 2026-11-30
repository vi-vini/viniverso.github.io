## Páginas 92‑109: resumo
1. **Distribuição de trabalho entre rasterizador HW e software** – Quando os triângulos ficam grandes o custo de dividir o trabalho pode ser menor que o rasterizador, mas na prática o rasterizador HW continua mais rápido; não há “ponto médio” útil.  
2. **Sobre‑draw do rasterizador** – Não há *per‑triangle culling* nem *hardware Hi‑Z*; o Nanite usa um *HZB* (Hierarchical Z‑Buffer) da moldura anterior que culla **clusters** (não pixels) com resolução baseada no tamanho de tela dos clusters. Over‑draw excessivo vem de clusters grandes, clusters sobrepostos, agregados e movimento rápido.  
3. **Granularidade de culling** – Clusters grandes (triângulos grandes) dão culling grosseiro → mais over‑draw. Em alguns casos, desenhar mais triângulos pode ser mais rápido que culling fino.  
4. **Ocultação de pequenas instâncias** – A hierarquia de clusters termina em um “root cluster” de **128 triângulos**; abaixo disso o custo deixa de escalar com a resolução. Instâncias muito pequenas não são cull‑adas porque podem ser blocos estruturais (ex.: paredes distantes).  
5. **Memória de instâncias** – Cada instância ocupa ~`float4x3` (12 bytes); 10 M instâncias ≈ 457 MB, logo a memória de instâncias pode se tornar um gargalo. Propõe‑se *hierarchical instancing* (instâncias de instâncias) no futuro.  
6. **Impostores de buffer de visibilidade** – Cada malha tem um atlas **12×12** de vistas (direções) com 12 px por direção, armazenando **Depth 8:8 + TriangleID** (≈ 40,5 KB por malha). Usado para substituir a malha quando está muito distante, mas gera pop‑ins perceptíveis.  
7. **Buffer de visibilidade (visibility buffer)** – Rasterização grava **Depth : VisibleClusterID : TriangleID**. O *decode* posterior fornece `InstanceID`, `ClusterID`, índices de vértices, posições, etc., permitindo que o *pixel shader* reconstrua todos os atributos como se a rasterização tradicional tivesse ocorrido.  
8. **Identificação de material** – O material de cada pixel é obtido a partir do `VisibleCluster` → `ClusterID + TriangleID` → `MaterialSlotID` → `MaterialID`.  
9. **Culling de materiais** – Usa‑se o teste de profundidade: o *Material ID* é escrito como valor de profundidade em um *Material Depth Buffer*. Um *full‑screen quad* por material é desenhado com teste `depth==materialDepth`, descartando pixels que não correspondem. Versões otimizadas desenham uma grade de tiles (8×4 ou 64×64) com máscara 32‑/64‑bits para evitar sobre‑draw.  
10. **Derivadas analíticas** – Em vez de derivadas finitas (que podem atravessar descontinuidades de UV ou de profundidade), o Nanite calcula **derivadas analíticas** dos atributos dentro do triângulo e as propaga pelo grafo de material via regra da cadeia. Só recorre a derivadas finitas quando necessário; custo extra < 2 % nas passagens de material.  

---

## Algoritmos e números
| Item | Valor / Limite |
|------|----------------|
| **Cluster size base** | 128 triângulos (root cluster) |
| **HZB** | Construído a partir da profundidade da moldura anterior; culla clusters, não pixels |
| **Impostor de visibilidade** | Atlas 12×12 vistas, 12 px por vista → 144 px total; 8:8 depth + TriangleID → ≈ 40,5 KB por malha |
| **Instâncias** | `float4x3` = 12 bytes; 10 M → 457 MB |
| **Material tile grid** | - Com wave intrinsics: 8×4 tiles → 32‑bit mask <br> - Sem wave intrinsics: 64×64 tiles → 64‑bit mask |
| **Triângulos rasterizados (exemplo de cena)** | 25 M triângulos (vs > 1 B na renderização tradicional) |
| **Clusters rasterizados** | 199 k clusters |
| **Visibilidade buffer** | Armazena Depth, VisibleClusterID, TriangleID por pixel |
| **Custo de derivadas analíticas** | < 2 % de overhead na passagem de material |

**Fluxo simplificado de culling e rasterização (Nanite)**  
1. **Construção do DAG** de clusters (LOD) → hierarquia de LOD.  
2. **HZB** da moldura anterior → culla clusters (coarse).  
3. **Instância culling** (GPU‑driven) → gera lista de clusters visíveis.  
4. **Rasterização** dos clusters visíveis → grava *visibility buffer*.  
5. **Decode** do buffer → recupera índices, posições, material.  
6. **Passagem de material**: <br> a) gerar *Material Depth Buffer* (CS). <br> b) desenhar quad/tiles por material com teste `depth==materialDepth`.  
7. **Derivadas**: cálculo analítico nas shaders de material; fallback finito quando necessário.  

---

## Aplicável ao nosso motor Three.js
### O que dá para usar no navegador
| Técnica | Como adaptar | Observações |
|--------|--------------|-------------|
| **Cluster‑based LOD + DAG** | Gerar offline uma hierarquia de clusters (e.g., 128 tri‑por‑cluster) e enviá‑la como buffers estruturados (GPU buffers). | Pode ser carregada via `GPUBuffer` (WebGPU) ou `BufferGeometry` (WebGL2) e percorrida em compute shaders. |
| **HZB culling** | Construir um HZB em um *render pass* de profundidade (WebGPU compute) e usá‑lo para descartar clusters antes da rasterização. | Necessário suporte a *storage textures* ou *image load/store*; WebGL2 tem limitações, mas pode usar *mipmap* da depth texture como aproximação. |
| **Visibility buffer** | Em vez de rasterizar tradicionalmente, escrever em um *texture2D* (RGBA32Uint) os valores `Depth|ClusterID|TriID`. | WebGPU permite *imageStore* em compute; em WebGL2 pode usar *pixel buffer objects* (PBO) com *gl_FragData* para gravação. |
| **Culling de materiais via depth** | Criar um *Material Depth Texture* onde o valor de profundidade = ID do material (ou índice). Renderizar quad/tiles por material usando teste `depthEqual`. | Funciona tanto em WebGPU quanto em WebGL2 (usar `glDepthFunc(GL_EQUAL)`). |
| **Derivadas analíticas** | Implementar nos shaders de material funções que calculam gradientes a partir dos atributos interpolados (ex.: `dFdx`, `dFdy` substituídos por derivadas analíticas pre‑calculadas). | Pode ser feito em GLSL/ WGSL; o custo extra < 2 % deve ser aceitável em dispositivos móveis. |
| **Impostores de visibilidade** | Gerar atlas de vistas (12×12) por objeto e armazenar depth+triID em uma textura; usar como fallback quando a distância supera um limiar. | Reduz a carga de triângulos distantes; porém requer lógica de troca de LOD no CPU/JS. |

### O que NÃO dá (ou é problemático) no navegador
- **Hardware Hi‑Z**: navegadores não expõem o Hi‑Z interno das GPUs; o culling coarse tem que ser implementado manualmente via HZB ou mip‑mapped depth textures, o que pode ser menos eficiente.  
- **Compute shaders com wave intrinsics** (ex.: 8×4 tile mask com operações de onda): WebGPU ainda não tem intrínsecos de wave; seria necessário fallback de 64×64 tiles, aumentando o custo de culling.  
- **Acesso simultâneo a buffers de instância massivos**: 10 M instâncias → > 400 MB; a maioria dos dispositivos móveis tem limites de memória de GPU muito menores (≈ 256 MB). Portanto, a estratégia de *hierarchical instancing* precisará ser muito agressiva ou evitada.  
- **Two‑pass occlusion culling** usado por Nanite (occlusion culling de clusters → rasterização novamente) é caro em WebGPU/WebGL2 porque não há suporte a *early‑Z* customizado e a latência de *dispatch* pode superar o ganho.  
- **Impostores de visibilidade com 40 KB por mesh** podem consumir muita memória em cenas com milhares de meshes; o fallback pode ser simplificado para *billboards* ou *low‑poly LODs* em vez de atlas completo.  

**Resumo prático:**  
- Podemos implementar a maior parte da pipeline de Nanite (clusters, HZB, visibility buffer, culling de material e derivadas analíticas) usando compute shaders e render passes suportados por WebGPU; em WebGL2 será mais limitado e exigirá truques (mip‑mapped depth, PBOs).  
- As partes que dependem de hardware específico (Hi‑Z, wave intrinsics, massive buffers de instância) precisarão de versões simplificadas ou de estratégias de fallback para manter a compatibilidade e a performance em dispositivos móveis.