# Registro de experimentos

## E0 — Diagnóstico e referência

- **Base:** main 32b102aaec526c88bade56c51c57c69f2cb15cf9; branch experimental/video-to-3dgs criada sem modificar a main.
- **Arquitetura:** site estático, Three 0.170, WebGL e GLTF/Meshopt. Nenhum backend WebGPU de reconstrução integrado foi identificado.
- **Ambiente desta rodada:** Linux Cloud, FFmpeg e Node presentes; Rust, wasm-pack, COLMAP e GPU acessível ausentes. Não usar o desempenho deste ambiente para alegar FPS de dispositivo móvel.
- **Preservação:** checkout /workspace/viniverso-jogo com arquivos locais não rastreados não foi usado para a implementação.

## E1 — Projeto original Gausify Orbit

| Item | Resultado |
|---|---|
| Fonte | obraia/gausify-orbit, commit 254585e69b0daab08e22e0ad6642bf42b49c2d02, pacote 0.5.0 |
| Instalação | pnpm install --frozen-lockfile: passou em clone isolado |
| Testes | pnpm test:web: 21/21 passaram |
| Build | pnpm web:build: falhou por ausência de web/pkg/brush_js.js |
| Dev server | Iniciou, mas /src/brush.ts devolveu HTTP 500 pelo mesmo módulo ausente |
| Diagnóstico | pnpm web:wasm exige Rust 1.99/wasm-pack e compila Brush fixado em outro commit |
| Fim a fim | N/A: sem build e sem GPU WebGPU acessível |

Os testes unitários cobrem partes da aplicação, não provam reconstrução, qualidade visual ou exportação de uma captura real. O fluxo descrito no código é quadros → máscara opcional → SfM → treino Brush → PLY/SOG. GLB de malha passa por processo adicional com profundidade/TSDF/bake.

## E2 — Brush independente

| Item | Resultado |
|---|---|
| Fonte | ArthurBrussee/brush, commit d43bd1e, Apache-2.0 |
| Entrada | Diretório COLMAP, Nerfstudio ou RealityCapture com poses |
| API web observada | initExisting, startTrainingFromDirectory, trainSteps, currentSplats().buffers(), free |
| Limite | Não estima câmera de vídeo bruto; exportação PLY não foi identificada no binding JS |
| Execução | Build WASM e treino bloqueados pela falta de Rust/wasm-pack e GPU |

Pausar é deixar de chamar trainSteps; cancelar requer liberar o treino e seus recursos. A demonstração usa pontos simplificados, não um visor de splats completo.

## E3 — Vídeo real para quadros

- **Fonte:** [Rudolf Khachatryan, Sculpture 1 (2002), vista 360°](https://commons.wikimedia.org/wiki/File:Rudolf_Khachatryan_-_Sculpture_1_(2002),_360-degree_view.webm), Wikimedia Commons, CC BY-SA 4.0 com atribuição exigida.
- **Entrada:** VP9 WebM, 600×1080, 25 fps, 49,32 s, 2.159.691 bytes.
- **Execução:** FFmpeg com seleção de 1 quadro por segundo produziu 49 quadros; tempo de parede 0,827 s; pico RSS 64.680 KiB.
- **Limite do material:** objeto gira diante de câmera fixa e fundo escuro; SfM convencional e extração geométrica podem falhar. Sem escala conhecida ou superfície de referência. O vídeo, os quadros e modelos derivados ficam fora do Git.

Resultados posteriores de reconstrução devem ser acrescentados com comando, parâmetros, hash, erros, vistas e condições de medição. Não chamar uma nuvem de pontos de 3DGS treinado.

## E4 — Preparação de quadros do Scan Lab

`python3 scan-lab/capture/prepare_dataset.py /tmp/scan-sculpture-1.webm /tmp/scan-prepared-test --frames 24 --candidates-per-frame 3 --long-edge 768`

O programa selecionou 24 de 72 candidatos em intervalos temporais com maior variância do Laplaciano; imagens 426×768, saída total 451.419 bytes incluindo manifesto. Tempo interno 1,294 s nesta execução. Repetição com os mesmos parâmetros produziu **os mesmos 24 arquivos byte a byte** e as mesmas pontuações/tempos estimados; tempo interno 1,6381 s. A nitidez não garante cobertura angular, poses ou qualidade do scan.

## E5 — SfM esparso de duas vistas, mesmo vídeo

`/workspace/scan-sfm-prototype/.venv/bin/python scan-lab/benchmarks/sfm_two_view.py /tmp/scan-sculpture-frames /tmp/scan-sfm-verified`

OpenCV 4.13.0, SIFT em região não preta, intrínsecos **supostos** com focal 1,2×altura (1296 px). Os quadros foram os mesmos 49 do E3. O par 0–1 teve 126 correspondências, 113 inliers de pose e 113 pontos triangulados com profundidade positiva e erro de reprojeção <3 px (mediana 0,172 px); 0–2 teve 62 pontos; 10–12 apenas 4 e 46–48 apenas 2. Extração de features da seleção de pares: 1,523 s. Os PLYs mostram **nuvens esparsas locais**, sem alinhamento global, bundle adjustment ou escala. A queda de pontos inviabiliza chamar este resultado de reconstrução completa e ressalta a limitação da captura giratória.
