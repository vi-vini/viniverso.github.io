# MeshletDrawingPipeline.js 1800–2700: pool de geometria e MeshletBatch
- **MeshletGeometryPool**: todas as geometrias num pool único (vértices + índices), com add/remove/compact — remover
  deixa buracos que `compact()` recupera; mover geometrias força reconstruir as tabelas do culling. É o análogo
  simplificado do "streaming" do Nanite (sem páginas sob demanda).
- **MeshletBatch** (1 por material): desenha **uma instância por cluster de 64 triângulos** (draw indireto; a fila "far"
  vem depois da "near"); fase 1 da oclusão desenha os clusters do quadro anterior na profundidade.
  - InstancedMesh e objetos com positionNode viram "instâncias"; matrizes de mundo, limites e matrizes anteriores
    (para motion vectors) são calculados NA GPU; a CPU só sobe as matrizes que mudaram (faixas de slots).
  - Um único buffer guarda matrizes + dados de instância para caber no limite de storage buffers por estágio
    (também usado pelo rasterizador por software do VisibilityBufferDrawingPipeline).
