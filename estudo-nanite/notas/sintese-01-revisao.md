# Revisão (Claude) da síntese s01 do gpt-oss — erros encontrados

Conferido contra nanite.txt e o código do three:
1. ERRADO: "Nanite pré-processamento: hash FNV-1a, 6 níveis por objeto, meshoptimizer Permissive/Prune, até 192 vértices"
   — isso é do MeshletGeometryUtils do three, não do Nanite. O Nanite: clusters de 128 triângulos (nanite.txt l.1078/1091),
   grupos de clusters particionados por grafo, simplificação QEM própria travando as bordas do grupo, e repetição
   até sobrar um cluster raiz → DAG (não "6 níveis").
2. ERRADO: "three faz frustum/cone culling na CPU/JS". O three faz na GPU (compute TSL: uma thread por objeto e por
   cluster, filas de trabalho, draw indireto) e tem oclusão em 2 fases com HZB do quadro anterior.
3. ORDEM: no Nanite a seleção de LOD (cut do DAG) e o culling acontecem juntos na travessia hierárquica (BVH de grupos)
   dentro das duas fases de oclusão; não são etapas separadas "culling → depois LOD".
4. OK: regra local de seleção (renderiza o cluster se o erro do pai na tela > limiar e o erro próprio ≤ limiar), erro
   projetado em pixels (l.1371-1396), raster por software para triângulos pequenos com atomic 64 bits, visibility buffer.
Conclusão: o gpt-oss resume bem trechos isolados, mas mistura fontes quando recebe várias de uma vez → nas próximas
sínteses, mandar uma fonte por vez e pedir citação da página.
