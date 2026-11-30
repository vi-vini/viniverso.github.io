# Protótipo WebGL2 de LOD por clusters (sem WebGPU)
- preprocessar.mjs (Node + meshoptimizer): malha densa → 6 LODs (simplify com LockBorder) → clusters de 64 tri com esfera+cone → terreno.bin/json
- lodClusters.js: escrito pelo gpt-oss (job c01); 2 bugs corrigidos por Claude (API updateRange do r170; cone tratado como ponto em vez de direção, teste trocado pelo conservador do meshoptimizer)
- Resultado (terreno de teste de 522.242 triângulos, swiftshader):
  perto 78.528 tri (15%, nível 1) · média 19.200 (3,7%, nível 4) · longe 7.872 (1,5%, nível 5); ~1 ms de CPU por quadro na seleção
- Limitação: LOD por objeto inteiro (como o three) → perto da câmera o terreno todo usa o nível 1. Próximo passo: dividir
  o terreno em blocos (cada bloco um MalhaLOD) ou o DAG do Nanite (grupos de clusters com bordas travadas).
