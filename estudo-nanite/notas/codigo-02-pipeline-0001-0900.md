# MeshletDrawingPipeline.js linhas 1–900: constantes, tabelas e materiais

## Orçamentos e tabelas (tudo na GPU, alocado por quadro)
- Até 2^24 instâncias (offsets guardados em float32); até 65535 geometrias; grupos de trabalho de 64 threads.
- **Orçamento de clusters**: 8 por objeto visível, mínimo 2^22. **Fila de trabalho** por batch: 4 itens por objeto,
  mínimo de 64 objetos, teto 2^20. Contadores lidos de volta a cada 30 projeções; os orçamentos estourados crescem ×1,5.
- **Oclusão adaptativa**: se a oclusão descarta menos de 30% dos clusters visíveis, ela é pulada (a 1ª fase de
  profundidade custaria mais do que economiza). Isso é medido de novo em 3 projeções antes de cada leitura dos contadores.
- **Tabela de batches** (3 linhas vec4 por batch): offset/contagem de objetos, fila, offset de dados, visibilidade,
  clusters por objeto, nº de LODs, flags (CONE = cone culling, FAR = troca de material ao longe).
- **Tabela de geometrias**: esfera envolvente, nº LODs, 1º triângulo e 1º cluster no "pool" de geometria, e por LOD:
  [1º triângulo, triângulos, 1º cluster, erro]. Vários objetos de geometrias diferentes com o MESMO material viram um
  batch → poucos draws.
- Estado por slot: LOD escolhido (0–254) ou CULLED (255), mais bits OCCLUDED (256) e FAR (512).

## Materiais
- `createDrawMaterial`: cria um NodeMaterial que lê ao vivo as propriedades do material original (getters/setters) —
  o usuário continua mexendo no material normal.
- `createAlphaDepthMaterial`: para alphaTest, um passe só de profundidade que descarta os mesmos fragmentos.
- `isSupportedMaterial`: só opaco ou alphaTest, FrontSide; nós que mudam geometria/cobertura/saída são recusados.
- `createDebugMaterial`: cor por cluster (hash) — útil para ver os clusters.
- Deformação (`positionNode`): aproxima por transformação afim amostrando em 7 pontos (tetraedro) + margem, para ainda
  conseguir fazer culling; deformação que lê outros atributos → nunca descartado (margem 1e20).

## Para nós
- O VAT das borboletas é exatamente "deformação que lê outro atributo" → o pipeline nunca descartaria; tudo bem, são
  poucos triângulos. Mas o enxame é InstancedMesh com material customizado (onBeforeCompile) → precisaria virar NodeMaterial/TSL.
- Muitos materiais do Metaverso são DoubleSide (folhagem alphaTest) → não suportados hoje; precisariam de FrontSide
  com geometria duplicada ou ficar no caminho normal.
- O desenho "por material em batch" combina com o nosso caso: ~90 materiais, centenas de objetos.
