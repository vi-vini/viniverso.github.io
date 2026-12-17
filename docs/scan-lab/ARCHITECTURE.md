# Arquitetura

## Diagnóstico do Viniverso

A branch parte da main em **32b102aaec526c88bade56c51c57c69f2cb15cf9**. O repositório é um site estático. A loja, o metaverso 3D e Quatro Momentos usam Three.js 0.170 por import map, WebGLRenderer e GLTFLoader com Meshopt. Quatro Momentos possui instancing e LOD para árvores. Há também uma build Unity servida no site. Não foi encontrado README ou AGENTS.md na main; as instruções próximas estão em CONTINUACAO-LOJA.md, SECURITY_AUDIT.md e metaverso/ferramentas/LEIA-ME.md. O checkout antigo em /workspace/viniverso-jogo tem arquivos locais não rastreados e foi preservado.

## Fronteiras de módulos

O laboratório experimental fica em **labs/scan-3d/**. Os contratos abaixo definem evolução proposta; não indicam que todos os adaptadores estejam implementados:

1. **capture/video-decoder**: arquivo local, metadados, quadros e timestamp.
2. **frame-selection**: nitidez, cobertura angular, rejeição de duplicatas e lista reproduzível.
3. **camera-estimation**: intrínsecos, extrínsecos, erro de reprojeção e incerteza.
4. **reconstruction**: adaptadores independentes para Gausify/Brush, COLMAP/gsplat e métodos neurais.
5. **mesh-reconstruction**: volume, superfície, reparos opcionais e registro da geometria original.
6. **rendering/exporters**: visão de pontos, splats e malhas; formatos identificados pelo esquema, não apenas pela extensão.
7. **benchmarks**: perfil, hashes do dataset, parâmetros, tempo, memória e qualidade.

Contrato conceitual:

    interface ReconstructionBackend {
      initialize(): Promise<void>;
      reconstruct(dataset, options, signal?: AbortSignal): Promise<ReconstructionResult>;
      dispose(): Promise<void>;
    }

O dataset transporta explicitamente timestamp, imagem, máscara, intrínsecos, pose e fonte de cada pose. Arquivos grandes e pesos não entram no Git. O processamento local não transmite vídeo. Backend remoto futuro exigirá autorização específica antes do envio.

## Unidades e coordenadas

- Representação interna proposta: sistema destro, X à direita, Y para cima, Z em direção ao observador, como Three.js; matriz câmera-para-mundo 4×4 em ordem explicitada no adaptador.
- Pixel: origem no canto superior esquerdo; X para direita, Y para baixo; intrínsecos fx, fy, cx, cy e dimensão da imagem registrada.
- COLMAP usa outra convenção de câmera e extrínsecos mundo-para-câmera; conversão requer teste com projeção/reprojeção, nunca troca implícita de sinal.
- Reconstrução monocular sem referência física usa **unidades arbitrárias**. Não imprimir medidas em milímetros nem oferecer medição como real até calibrar escala por alvo conhecido e registrar incerteza.
- A orientação final deve ser registrada no projeto e nas exportações. Splats e malhas carregam campos diferentes mesmo quando ambos usam PLY.

## Isolamento

Gausify Orbit usa React 19, Three 0.186 e Brush WASM/WebGPU. A UI estática do Viniverso usa Three 0.170. O primeiro passo é integração por adaptador ou isolamento de aplicação na rota experimental, sem alterar o runtime do jogo. Eventual compartilhamento de buffers WebGPU depende de comprovação no mesmo device e ciclo de vida; não é assumido. Uma viewport WebGL pode ter transferência CPU/GPU adicional.
