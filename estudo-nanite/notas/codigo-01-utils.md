# MeshletGeometryUtils.js (three 0.187) — o que faz

1. **Solda vértices iguais** (hash FNV-1a dos bits de posição+normal+uv+extras, tabela de endereçamento aberto).
   Sem isso, geometria não indexada vira clusters de ~21 triângulos e o simplificador não consegue colapsar arestas.
   → NOSSO CASO: o exportador UnityPy gera malhas indexadas, mas o FBX do VAT vem desindexado (594 vértices) — soldar antes.
2. **Cadeia de 6 LODs discretos por objeto** (LOD_TARGETS): proporção 1 / 0.55 / 0.25 / 0.1 / 0.04 / 0.015 dos triângulos,
   erro-alvo crescente, pesos de atributo decrescentes, flags do meshoptimizer (Permissive cruza costuras, Prune tira peças
   pequenas, Regularize). Se um nível reduz menos de 15%, refaz com simplifySloppy (sem preservar topologia, erro ×4).
   O erro de cada nível é acumulado e convertido para unidades do objeto (×getScale).
3. **Clusters de 64 triângulos** (MeshoptClusterizer.buildMeshlets, até 192 vértices por cluster porque os vértices são
   puxados pelo índice global — "vertex pulling"), completados com triângulos degenerados até 64 exatos.
4. Por cluster: **esfera envolvente + cone de normais** (para descartar clusters de costas: cone culling).
5. Tudo vai para storage buffers (vértices intercalados em vec4, índices, bounds) → exige WebGPU.

## Diferença crucial para o Nanite
- three: LOD **por objeto inteiro** (escolhe 1 nível para o objeto todo pela projeção do erro na tela), depois descarta
  clusters daquele nível. Nanite: **DAG de grupos de clusters**, LOD escolhido **por cluster** (partes próximas em detalhe,
  partes distantes simplificadas, sem rachaduras porque grupos simplificam travando as bordas compartilhadas).
- Logo, o pipeline do three é "Nanite-lite": ótimo para MUITOS objetos médios; para UM objeto gigante (terreno, cenário
  inteiro numa malha) o Nanite verdadeiro ganha.

## Para o nosso motor
- Os terrenos (12 × 128²) e os "Combined Mesh" estáticos do Metaverso são exatamente os objetos gigantes → precisam ou de
  dividir em pedaços antes (aí o LOD por objeto vira quase LOD por região), ou do DAG.
- O meshoptimizer (clusterizer + simplifier) roda em JS/wasm no navegador e também em Node → podemos pré-processar no build
  (offline) e salvar os LODs/clusters num .bin, em vez de calcular no celular.
