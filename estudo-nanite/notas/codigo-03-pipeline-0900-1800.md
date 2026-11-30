# MeshletDrawingPipeline.js 900–1800: a classe MeshletCulling (o coração da GPU)

Passes de compute por quadro:
1. **Por objeto** (1 thread/objeto): esfera envolvente × 6 planos do frustum; escolha do LOD:
   - objetos de `THREE.LOD`: pela distância, como LOD.update();
   - demais: **erro em pixels** = erroMundo / distância × cot(fov/2) × alturaTela / 2 (ortográfica: erro×2/alturaFrustum×altura/2).
     Os erros crescem com o nível → pega o ÚLTIMO nível com erro ≤ limiar (o mais simples aceitável).
   - raio na tela < mínimo → não desenha; < "coarse" → usa o nível mais simples; além da distância de troca → material "far".
   - aloca os clusters do nível escolhido: soma de prefixo no workgroup + 1 operação atômica por workgroup.
2. **Por cluster** (1 thread/cluster, despacho indireto em linhas de 65535 workgroups):
   - objeto inteiro ocluso → seus clusters nem são testados;
   - **cone culling** (todos os triângulos de costas) — exige escala uniforme positiva; desligado em sombras e em deformados;
   - vai para a fila "perto" ou "longe" do batch.
3. **Oclusão em 2 fases**: fase 1 desenha os clusters visíveis no quadro anterior na profundidade da "occlusion view";
   gera o HZB; fase 2 testa todos contra o HZB e acrescenta os que ficaram visíveis. Cada cluster guarda (LOD+1) se
   estava visível — clusters de outro nível vão para a fase 2.
   Teste HZB (`createOcclusionTest`): caixa em volta da esfera → retângulo em pixels → nível do mip em que o retângulo
   cobre no máximo 2×2 texels → compara profundidade. Esfera cruzando o plano da câmera = visível.
4. **1 thread por fila** escreve os argumentos de draw indireto.
CPU: só mantém tabelas (add/remove batch, addGeometry, updateView com as matrizes) e lê contadores de volta a cada 30 projeções.

## Comparado ao Nanite
- Igual: GPU-driven, oclusão em 2 fases com HZB do quadro anterior, cone culling, erro projetado em pixels.
- Diferente: LOD por OBJETO (o Nanite escolhe por cluster no DAG), sem rasterizador por software, sem streaming de páginas.

## Fallback WebGL2 viável para nós (sem compute)
- Objeto → escolher LOD por erro em pixels na CPU (mesma fórmula) usando os 6 níveis do MeshletGeometryUtils gerados offline;
- clusters: frustum + cone na CPU com three-mesh-bvh/arrays, montando o index buffer por draw (BatchedMesh/multiDraw);
- oclusão: pular (ou usar a do quadro anterior por objeto com occlusion queries do WebGL2).
