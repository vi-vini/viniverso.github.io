# Viniverso Scan Lab

Laboratório experimental de vídeo para reconstrução 3D. O trabalho está isolado na branch **experimental/video-to-3dgs**. Não integra o jogo publicado nem envia capturas para um servidor.

## Estado verificável

- O site existente é estático e usa Three.js 0.170 com WebGL. Não há um treinador WebGPU existente para reutilizar.
- O Gausify Orbit foi executado em clone independente: 21 testes web passaram. O aplicativo completo ainda não iniciou, porque falta o pacote WASM gerado do Brush.
- O Brush foi inspecionado: ele treina a partir de imagens **com poses de câmera**, não estima essas poses a partir de vídeo. Não há GPU acessível neste ambiente para validar treinamento.
- Um vídeo real e licenciado foi decodificado em 49 imagens. Isso demonstra a etapa de extração, não uma reconstrução por si.
- As etapas de superfície, splat treinado, compressão, medição física e impressão são independentes. Nenhuma é considerada concluída por uma pré-visualização de pontos.

## Execução

O Viniverso não possui build global: sirva a raiz do repositório com um servidor HTTP estático:

    python3 -m http.server 8000

Abra **http://localhost:8000/labs/scan-3d/** quando a interface da branch estiver presente. Não abra o HTML diretamente por arquivo, pois módulos, importações e vídeo local dependem do contexto HTTP. Vídeos do usuário devem ficar no dispositivo; a demonstração não exige upload.

O experimento independente de referência está em obraia/gausify-orbit, commit 254585e. Seus comandos são pnpm install, pnpm test:web e, com Rust 1.99 e wasm-pack instalados, pnpm web:wasm e pnpm web:dev. Esse aplicativo não é uma dependência incorporada ao Viniverso.

## Leitura

- [Pesquisa](RESEARCH.md) e [licenças](LICENSES.md): seleção de componentes e condições de uso.
- [Arquitetura](ARCHITECTURE.md): contratos previstos e sistemas de coordenadas.
- [Experimentos](EXPERIMENTS.md) e [benchmarks](BENCHMARKS.md): resultados reproduzíveis, inclusive falhas.
- [Compatibilidade](COMPATIBILITY.md), [captura](CAPTURE_GUIDE.md), [decisões](DECISIONS.md) e [próximos passos](ROADMAP.md).

**Critério de aceite:** um arquivo PLY de pontos não equivale a um splat treinado; um GLB visualmente fechado não equivale a uma malha calibrada e pronta para impressão.

## Demonstração que pode ser aberta

Na rota local, clique em **Explorar escultura de exemplo**. A malha compacta tem 17.438 triângulos e 419.380 bytes. A [comparação com dois quadros reais](../../labs/scan-3d/sample/comparison.png) mostra onde se perderam as aberturas nas chapas. Imagem e malha derivadas de Rudolf Khachatryan / rudolfart.com, Sculpture 1, sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). O vídeo original fica fora do Git.

Para repetir a reconstrução CPU em Linux com FFmpeg e Python 3.12, baixe o vídeo original da fonte do experimento E3. Use diretórios novos para cada execução.

    python3 -m venv /tmp/vini-hull-env
    /tmp/vini-hull-env/bin/pip install numpy==2.3.5 scipy==1.17.0 pillow==13.0.0 vtk==9.3.1
    /tmp/vini-hull-env/bin/python scan-lab/backends/turntable_visual_hull.py captura.webm --out /tmp/vini-captura --threshold 12
    /tmp/vini-hull-env/bin/python scan-lab/backends/refine_hull.py /tmp/vini-captura

O backend pressupõe uma volta uniforme, câmera fixa e fundo preto. Preserva a saída bruta. A escala é arbitrária. O navegador prepara imagens, exporta ZIP e abre malhas ou nuvens. O processamento de superfície acima roda pelo terminal.

Para reconstruir diretamente no navegador, carregue um vídeo de uma volta completa com câmera fixa e fundo escuro. Selecione **Extrair e selecionar**, confirme as condições da captura e clique em **Gerar malha experimental**. Escolha PLY ou GLB em **Formato da malha** e clique em **Baixar malha**. Para esculturas vazadas, compare a mesma seleção de quadros com **Preservar aberturas visíveis** ativado e desativado.
