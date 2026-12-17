# Proveniência e licenças

Verificações de código feitas nos repositórios canônicos. Licenças de código **não** cobrem automaticamente pesos, vídeos, modelos ou datasets. Fixar commits antes de incorporar componentes.

| Componente | Repositório | Licença/condição observada |
|---|---|---|
| Gausify Orbit | [obraia/gausify-orbit](https://github.com/obraia/gausify-orbit) | MIT |
| Brush | [ArthurBrussee/brush](https://github.com/ArthurBrussee/brush) | Apache-2.0 |
| Mediabunny | [Vanilagy/mediabunny](https://github.com/Vanilagy/mediabunny) | MPL-2.0 |
| OpenCV | [opencv/opencv](https://github.com/opencv/opencv) | Apache-2.0 |
| ONNX Runtime | [microsoft/onnxruntime](https://github.com/microsoft/onnxruntime) | MIT |
| gsplat, Nerfstudio | [gsplat](https://github.com/nerfstudio-project/gsplat), [Nerfstudio](https://github.com/nerfstudio-project/nerfstudio) | Apache-2.0 |
| COLMAP, GLOMAP | [COLMAP](https://github.com/colmap/colmap), [GLOMAP](https://github.com/colmap/glomap) | BSD; GLOMAP arquivado e incorporado ao COLMAP |
| LichtFeld Studio | [MrNeRF/LichtFeld-Studio](https://github.com/MrNeRF/LichtFeld-Studio) | GPL-3.0; endereço fornecido inicialmente não está ativo |
| MapAnything | [facebookresearch/map-anything](https://github.com/facebookresearch/map-anything) | Código Apache-2.0; pesos têm versões Apache e CC BY-NC |
| VGGT | [facebookresearch/vggt](https://github.com/facebookresearch/vggt) | Licença Meta específica; verificar checkpoint comercial separado |
| VGGT-Omega, LongSplat, MASt3R-SLAM | [VGGT-Omega](https://github.com/facebookresearch/vggt-omega), [LongSplat](https://github.com/NVlabs/LongSplat), [MASt3R-SLAM](https://github.com/rmurai0610/MASt3R-SLAM) | Pesquisa/não comercial; não integrar ao produto sem outra licença |
| Depth Anything 3 | [ByteDance-Seed/Depth-Anything-3](https://github.com/ByteDance-Seed/Depth-Anything-3) | Código Apache-2.0; pesos BASE/SMALL Apache, modelos maiores e GS CC BY-NC |
| SAM 2, LightGlue | [SAM 2](https://github.com/facebookresearch/sam2), [LightGlue](https://github.com/cvg/LightGlue) | Código Apache-2.0; verificar cada peso antes de redistribuição |
| MILo, 2DGS, SuGaR, GOF | [MILo](https://github.com/Anttwo/MILo), [2DGS](https://github.com/hbb1/2d-gaussian-splatting), [SuGaR](https://github.com/Anttwo/SuGaR), [GOF](https://github.com/autonomousvision/gaussian-opacity-fields) | Condições Inria/MPII de pesquisa/não comercial |
| Open3D | [isl-org/Open3D](https://github.com/isl-org/Open3D) | MIT |
| OpenMVS | [cdcseacave/openMVS](https://github.com/cdcseacave/openMVS) | AGPL-3.0; avaliar obrigações para serviço |
| SplatTransform, SuperSplat, PlayCanvas | [SplatTransform](https://github.com/playcanvas/splat-transform), [SuperSplat](https://github.com/playcanvas/supersplat), [Engine](https://github.com/playcanvas/engine) | MIT |
| Spark, GaussianSplats3D | [Spark](https://github.com/sparkjsdev/spark), [GaussianSplats3D](https://github.com/mkkellogg/GaussianSplats3D) | MIT |
| SPZ, meshoptimizer, xatlas | [SPZ](https://github.com/nianticlabs/spz), [meshoptimizer](https://github.com/zeux/meshoptimizer), [xatlas](https://github.com/jpcy/xatlas) | MIT |

## Dataset real E3

[Rudolf Khachatryan, “Sculpture 1” (2002), vista 360°](https://commons.wikimedia.org/wiki/File:Rudolf_Khachatryan_-_Sculpture_1_(2002),_360-degree_view.webm) está marcado no Wikimedia Commons como CC BY-SA 4.0, com atribuição exigida. Creditar artista, obra, fonte, licença e alterações ao compartilhar derivados. O arquivo de vídeo não é incorporado ao repositório. O uso futuro de outras capturas depende da licença individual de cada obra e filmagem.

O Gausify oferece segmentação opcional; o preset RMBG-1.4 usa pesos não comerciais, então não será a escolha padrão para um fluxo com aplicação comercial. SAM 2.1 tiny é alternativa a verificar em execução. Esta tabela não autoriza redistribuição de pesos ou datasets sem conferir seus termos atuais.
