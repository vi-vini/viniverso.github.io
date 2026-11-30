# Estudo: Nanite (Karis, SIGGRAPH 2021) + three.js MeshletDrawingPipeline → motor do Metaverso

Fontes: /mnt/user-data/uploads/0a32507b-Karis_Nanite_SIGGRAPH_Advances_2021_final.pdf (texto em nanite.txt, 155 págs)
three@0.187 em /home/claude/estudo/node_modules/three/examples/jsm:
  pipelines/MeshletDrawingPipeline.js (5571 linhas, WebGPU + TSL + compute), utils/MeshletGeometryUtils.js (417, meshoptimizer
  clusterizer+simplifier, MESHLET_SIZE 64, LODs), pipelines/VisibilityBufferDrawingPipeline.js (954).
O branch do GPT do usuário NÃO foi enviado ao GitHub (créditos acabaram) — começar do zero.

## Loop (cada rodada)
1. Coletar resumos n01..n10 do gpt-oss (claude-ponte\saida\nXX-nanite.json) → colar em notas/nanite-XX.md, conferir contra o PDF (ver páginas com pdftoppm quando necessário).
2. Ler 1 trecho (~900 linhas) do MeshletDrawingPipeline.js / Utils e escrever notas/codigo-XX.md (o que faz, estruturas, shaders).
3. Mandar ao gpt-oss perguntas de compreensão/síntese específicas (ex.: "compare o DAG de LOD do Nanite com os LOD_TARGETS do MeshletGeometryUtils").
4. Atualizar "Síntese" abaixo. Quando a compreensão estiver completa: protótipo em /home/claude/estudo/prototipo
   (cena de teste com milhões de triângulos: WebGPURenderer + MeshletDrawingPipeline; medir no celular; fallback WebGL2 =
   LOD por clusters na CPU + frustum culling de clusters + BatchedMesh).
5. Agendar a próxima rodada.

## Andamento
- [x] Nanite 1-22  - [x] 23-44 - [x] 45-59 (notas/nanite-0X.md, gpt-oss; conferir) - [x] 60-156 todas resumidas (notas/nanite-04..10) — síntese s01 na fila do gpt-oss
- [x] Código: Utils (notas/codigo-01-utils.md) | [x] Pipeline 1-900 (notas/codigo-02) | [x] 900-1800 (notas/codigo-03) | [x] 1800-2700 | 2700-3600 | 3600-4500 | 4500-5571 | VisibilityBuffer
- [~] Síntese (sintese-01 do gpt-oss + revisao com erros corrigidos)  - [x] Protótipo WebGL2 (prototipo/NOTAS.md)  - [ ] Integração no /metaverso3d (requer migrar three 0.170 → 0.187 e WebGPURenderer)

## Síntese
(vazio)
