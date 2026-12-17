# Pesquisa técnica

As fontes abaixo são os repositórios canônicos consultados. Existência, documentação e licença foram examinadas; “testado” significa uma execução registrada em [EXPERIMENTS.md](EXPERIMENTS.md). A presença de um recurso no README de terceiros não constitui resultado nosso.

| Etapa | Candidatos | Evidência e decisão atual |
|---|---|---|
| Vídeo para 3DGS no navegador | [Gausify Orbit](https://github.com/obraia/gausify-orbit) | Referência de fluxo completo: quadros, seleção, máscara opcional, SfM, Brush e exportação. Testes unitários passam; build completo bloqueado pelo WASM. |
| Decodificação | [Mediabunny](https://github.com/Vanilagy/mediabunny), vídeo HTML | Gausify extrai quadros principalmente por seek no HTMLVideoElement e OffscreenCanvas. Mediabunny é usado em outras funções do projeto. Testar precisão temporal antes de escolher um decoder. |
| Máscara | [SAM 2](https://github.com/facebookresearch/sam2), [ONNX Runtime](https://github.com/microsoft/onnxruntime), [OpenCV](https://github.com/opencv/opencv) | Separar máscara da estimativa de câmera. Pesos neurais requerem verificação de licença própria. |
| Poses | [COLMAP](https://github.com/colmap/colmap), [LightGlue](https://github.com/cvg/LightGlue), SfM do Gausify | Poses são entrada obrigatória do treinador Brush. GLOMAP foi incorporado ao COLMAP. |
| Treino local | [Brush](https://github.com/ArthurBrussee/brush) | Rust/WASM/WebGPU; recebe datasets com poses. Binding JS ainda sem exportação PLY direta verificada. |
| Treino de referência | [Nerfstudio](https://github.com/nerfstudio-project/nerfstudio), [gsplat](https://github.com/nerfstudio-project/gsplat) | Pipeline Python/CUDA isolado, não instalado nem executado aqui. |
| Poses e profundidade por IA | [MapAnything](https://github.com/facebookresearch/map-anything), [VGGT](https://github.com/facebookresearch/vggt), [VGGT-Omega](https://github.com/facebookresearch/vggt-omega), [Depth Anything 3](https://github.com/ByteDance-Seed/Depth-Anything-3), [MASt3R-SLAM](https://github.com/rmurai0610/MASt3R-SLAM), [LongSplat](https://github.com/NVlabs/LongSplat) | Pesquisa de APIs e pesos pendente. Profundidade inferida não substitui superfície documentada. Várias licenças são não comerciais. |
| Superfície | [Open3D](https://github.com/isl-org/Open3D), [OpenMVS](https://github.com/cdcseacave/openMVS), [MILo](https://github.com/Anttwo/MILo), [2DGS](https://github.com/hbb1/2d-gaussian-splatting), [SuGaR](https://github.com/Anttwo/SuGaR), [GOF](https://github.com/autonomousvision/gaussian-opacity-fields) | Testar TSDF, Poisson e integridade geométrica com referência física. Não inferir malha da existência de gaussianas. |
| Visualização | [Spark](https://github.com/sparkjsdev/spark), [GaussianSplats3D](https://github.com/mkkellogg/GaussianSplats3D), [PlayCanvas](https://github.com/playcanvas/engine), [SuperSplat](https://github.com/playcanvas/supersplat) | Spark atual exige Three >=0.180; Viniverso usa 0.170. Isolar o laboratório ou testar uma versão compatível. |
| Compressão e UV | [SplatTransform](https://github.com/playcanvas/splat-transform), [SPZ](https://github.com/nianticlabs/spz), [meshoptimizer](https://github.com/zeux/meshoptimizer), [xatlas](https://github.com/jpcy/xatlas) | Comparação de PLY/SOG/SPZ/streaming ainda pendente. GLB com extensão de splat não é GLB de malha. |

O repositório informado como **colmap/glomap** está arquivado e informa que o projeto passou a integrar o COLMAP. O endereço informado **LichtFeld-Studio/LichtFeld-Studio** não está ativo; o projeto está em [MrNeRF/LichtFeld-Studio](https://github.com/MrNeRF/LichtFeld-Studio). A licença deste último é GPL-3.0.

## Perguntas ainda abertas

1. O SfM do Gausify recupera câmeras estáveis na captura licenciada, que usa objeto giratório?
2. A versão de Brush compilada pelo Gausify mantém as APIs e a licença esperadas?
3. Quais formatos podem ser convertidos sem perda semântica: PLY de pontos, PLY de splats, SOG e SPZ?
4. Qual visor de splats cabe no orçamento móvel e na versão do Three do jogo?
5. Existe escala métrica mensurável e referência geométrica para avaliar a escultura? No vídeo de teste atual, não.

Pontuações de 0 a 100 e rankings por uso permanecem **N/A** até executar os mesmos datasets, vistas e perfis. Popularidade do projeto não substitui essas medições.
