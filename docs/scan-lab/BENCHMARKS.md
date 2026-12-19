# Benchmarks e critérios

Cada linha comparativa deve fixar dataset, hashes, quadros de treino, vistas de avaliação, resolução, máscara, intrínsecos, hardware, navegador, versão e parâmetros. Sem isso, diferenças de tempo ou aparência não são atribuíveis ao método.

## Resultados medidos nesta rodada

| Etapa | Entrada/perfil | Tempo | Pico RAM | Resultado |
|---|---|---:|---:|---|
| Decodificação e extração FFmpeg | VP9 600×1080, 49,32 s, filtro 1 fps, Linux Cloud CPU | 0,827 s | 64.680 KiB RSS | 49 imagens |
| Testes unitários Gausify Orbit | Commit 254585e, Node/pnpm | 9,7 s aprox. | N/A | 21/21 |
| Build Gausify Orbit | Sem WASM Brush | N/A | N/A | Falha documentada |
| Treino Brush WebGPU | GPU indisponível | N/A | N/A | Não executado |
| Primeiro splat treinado | N/A | N/A | N/A | Não gerado |
| Seleção Viniverso (E4) | Mesmo VP9, 72 candidatos, 24 quadros 426×768, CPU | 1,294 s; repetição 1,638 s | N/A | 24 imagens byte a byte reproduzíveis |
| SfM duas vistas (E5) | Mesmo 49 quadros, OpenCV 4.13/SIFT, focal suposta | 1,523 s features dos pares | N/A | 113 pontos no par 0–1; apenas 2 no par 46–48 |

O número de quadros é uma medição de processamento, não de qualidade geométrica. A duração de testes unitários não é benchmark de reconstrução.
O ambiente E4/E5 é Linux x86_64, Python 3.12.14, CPU AMD EPYC 9V74 com 3 CPUs visíveis, FFmpeg 7.1.5; sem `/dev/dri` ou GPU mensurável. E5 usa OpenCV 4.13.0 e NumPy 2.2.6 em venv isolado. Os 0,172 px de reprojeção de um par não medem fidelidade de superfície nem qualidade entre vistas distantes.

## Planilha a preencher com experimentos reais

| Grupo | Medições |
|---|---|
| Processamento | Decodificação, seleção, poses, treino, exportação, RAM, VRAM |
| Imagem | PSNR, SSIM, LPIPS, textura, contorno, consistência multivista, artefatos flutuantes |
| Geometria | Erro em mm somente com escala, Chamfer, F-score, Hausdorff, buracos, topologia, relevo, triângulos |
| Render | FPS médio/mínimo, tempo de quadro P95/P99, primeiro desenho, carregamento, gaussianas visíveis, bytes, memória |
| Dispositivo | CPU, GPU real ou software, RAM, SO, navegador, viewport, DPR e perfil de energia |

Metas experimentais: 60 FPS desktop, 30 FPS móvel, primeiro desenho até 3 s em asset compacto. Testes de 100 mil a 10 milhões de gaussianas dependem de assets adequados; material sintético só poderá medir carga, não fidelidade. FPS, compressão e qualidade visual permanecem **N/A** enquanto faltarem assets reconstruídos e dispositivos reais. Nunca rotular SwiftShader como GPU móvel.

## Comparação executada com a escultura

Com 49 quadros, 39 usados na interseção e 10 para avaliar o contorno, a grade de 78×161×78 produziu 96.005 voxels ocupados. Contra as mesmas dez máscaras automáticas (limiar 12), a sobreposição média de silhuetas passou de 0,82889 a 0,88234 ao reduzir o limiar de reconstrução de 22 para 12. A estimativa de enquadramento usa as caixas de todas as vistas, inclusive as de avaliação. Essas medidas descrevem contorno e têm dependência dessa estimativa compartilhada. A malha crua tem 49.896 triângulos e dez componentes. Reter o maior componente, suavizar e reduzir para 17.438 triângulos trouxe o índice para 0,87913. O Blender abriu o GLB. Na repetição, extração 1,496 s, segmentação 2,671 s, interseção 0,124 s, exportação 0,137 s. RSS do processo Python 182.680 KiB.

Chromium com renderização por software abriu GLB, PLY com faces e PLY de pontos. O teste com vídeo exportou ZIP íntegro com oito quadros (295 KiB). Em viewport de 390×844, três fotos foram preparadas em 0,21 s. Safari, aparelho físico e desempenho de rasterização de gaussianas continuam pendentes.

SplatTransform 3.13.1 no commit f880c5c18bb10cc8dadbf2947d62ba9c40a3a6d9 converteu 20.000 gaussianas isotrópicas inicializadas sobre a superfície, de cor e opacidade uniformes, para SPZ em 0,120 s. O PLY tinha 1.360.473 bytes e o SPZ 55.393 bytes (24,6×). A volta para PLY leu 20.000 gaussianas em 0,044 s. Os atributos uniformes favorecem a compressão. Qualidade fotográfica e taxa de compressão de modelos treinados continuam sem medição.

    python3 scan-lab/exporters/mesh_to_seed_splats.py /tmp/vini-captura/hull.ply /tmp/seed.ply --limit 20000
    splat-transform /tmp/seed.ply /tmp/seed.spz
    splat-transform /tmp/seed.spz /tmp/roundtrip.ply

### Aberturas na escultura, reconstrução no navegador

Chromium headless, SwiftShader, viewport 1280×800, mesmo vídeo E3, 16 quadros, limiar 22, grade 48×96×48. Com o preenchimento padrão, a página gerou e exportou 10.398 vértices e 20.980 triângulos (388 KiB, 0,39 s após seleção). Ao ativar **Preservar aberturas visíveis**, produziu 20.698 vértices e 45.700 triângulos (823 KiB, 0,36 s). Ambos os PLYs foram baixados pelo botão da página e a malha apareceu no visor. As medições individuais de tempo são descritivas. Os novos contornos também respondem a sombras, portanto a opção é manual e precisão geométrica continua sem referência medida.

### Exportação GLB no navegador

Com 16 quadros do vídeo E3, limiar 22 e preenchimento padrão, o navegador gerou 10.398 vértices e 20.980 triângulos. A reconstrução levou 0,42 s em Chromium com SwiftShader. O GLB baixado pela página tinha 377.260 bytes. Reabrir esse arquivo no próprio visor restituiu 20.980 triângulos. Comparamos os dados binários das posições e dos índices com o PLY do mesmo experimento e ambos coincidiram integralmente. A malha usa escala arbitrária e não inclui textura fotográfica.

### Projeção de cores no GLB

Na mesma escultura E3, 16 quadros, limiar 22 e silhuetas preenchidas, a opção de cor gravou COLOR_0 em RGB linear para 10.398 vértices. As posições e os índices coincidiram byte a byte com o GLB neutro anterior. O tamanho passou de 377.260 a 502.180 bytes. Chromium/SwiftShader reabriu os 20.980 triângulos sem erros JS. A aproximação ortográfica usa profundidade por pixel amostrada nos vértices. Reflexos, sombra e desvios do eixo da mesa afetam a aparência. A saída PLY continua geométrica. A amostra GLB colorida deriva de Sculpture 1 (2002), Rudolf Khachatryan / rudolfart.com, sob CC BY-SA 4.0, com atribuição e fonte no visor.
