# Gaussian Splatting no Viniverso

## Objetivo

Expor esculturas impressas em 3D com QR codes que abrem a obra virtual e a galeria no navegador do celular. O visitante pode explorar de qualquer lugar ou, quando estiver no local, optar por usar os sensores e contribuir com um mapa agregado de deslocamento. Tudo deve funcionar pela web. A prova inicial usa o apartamento para testar a renderização de um espaço real junto com objetos Three.js na mesma câmera e no mesmo canvas.

A rota `gaussian-splatting/` tem seu próprio import map com Three.js r180, versão usada no início rápido do Spark 2.4.0. O visualizador atual do Viniverso usa r170. `camada-splats.js` recebe a cena e o renderizador do ambiente que a chama. Para integrar diretamente a camada no Metaverso V, primeiro valide a atualização de Three.js com GLTFLoader, Meshopt, BVH, materiais, câmera e efeitos daquela rota.

## Fluxo da exposição

1. **Abrir a obra.** Reaproveitar o gerador `#qr-codes` e os identificadores de `MODELS` do Viniverso. Cada QR de exposição aponta para uma URL HTTPS estável que resolve uma galeria e uma estação publicadas. A estação associa a obra à zona, à posição em metros e à orientação de referência. O mesmo link permite conhecer a obra de casa. IDs desconhecidos abrem a galeria com uma mensagem e a opção de escolher uma obra válida.
2. **Explorar no celular.** Mostrar primeiro a obra ou a versão leve da galeria com controles por toque. Abrir o scan no Three.js sob demanda e reaproveitar a mesma origem, escala e posição das obras no GLB simplificado. A malha dá forma ao piso, às paredes, às aberturas e às colisões. Usar a projeção do piso para o mapa 2D.
3. **Orientar e localizar.** A ação “Usar movimento do celular” ativa a orientação local da câmera em relação à vista escolhida. Abrir o QR informa qual estação foi selecionada. Para estimar a posição física e alinhar a direção do aparelho com a estação, testar a releitura pela câmera de um marcador de tamanho e pose conhecidos, como um AprilTag ao lado do QR. Processar a imagem localmente e estimar a pose a partir dos cantos detectados e dos parâmetros da câmera. Registrar as zonas confirmadas e sinalizar os trechos sem posição conhecida. A geolocalização web fica como experimento opcional de proximidade do prédio, sempre exibindo a precisão reportada. [Posição e precisão da geolocalização](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationCoordinates) · [Câmera em HTTPS](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) · [Estimativa de pose do AprilTag](https://github.com/AprilRobotics/apriltag#pose-estimation)
4. **Contribuir para o mapa.** “Simular circulação por zona” permite autorizar a contagem fictícia independentemente da câmera e da orientação. Antes de uma coleta real, decidir com o responsável pela exposição finalidade, acesso e tempo de retenção. Projetar a agregação sem guardar imagens da câmera, GPS bruto, dados brutos de sensores ou identificadores persistentes do aparelho. Uma visita virtual, a URL compartilhada e a exploração por toque ficam fora das contagens de presença física. Ao parar, encerrar novos eventos e liberar os listeners e streams usados pelo recurso encerrado.

A base é uma página HTTPS com Three.js e controles por toque. Qualquer recurso opcional deve ter um caminho utilizável quando a permissão é recusada, o sensor não responde ou a API está indisponível. Testar Safari no iPhone e Chrome no Android. WebXR pode ser explorado em aparelhos compatíveis depois que o fluxo básico passar nos dois navegadores. [Compatibilidade e sessões WebXR](https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API/Lifecycle)

## Escala e malha da galeria

1. Antes da captura, medir distâncias entre referências distribuídas no local, com trena ou medidor a laser. Usar pelo menos quatro pontos de controle, incluindo referências em alturas diferentes, e guardar medidas independentes para validação.
2. Reconstruir a cena a partir das imagens, do LiDAR ou dos dois. Ajustar uma transformação de similaridade a partir das referências medidas, aplicar à nuvem, aos splats, à malha e às estações e alinhar o piso ao eixo horizontal. Documentar unidades, eixos e origem da galeria.
3. Traçar a planta e simplificar piso, paredes e vãos a partir da nuvem calibrada, usando as medidas de campo para verificar as dimensões. Exportar GLB, planta e zonas no mesmo referencial. O scan fornece aparência e referências visuais. A precisão vem do erro medido após calibrar os modelos e verificar pontos que ficaram fora do ajuste. [Reconstrução do COLMAP](https://colmap.github.io/tutorial.html) · [Transformação de similaridade no COLMAP](https://colmap.github.io/faq.html#geo-registration) · [Exportação de geometria do Nerfstudio](https://docs.nerf.studio/quickstart/export_geometry.html)

### Conferência de escala e distâncias

O script local `scripts/validar-medidas-galeria.mjs` ajusta uma escala em metros por unidade do scan a partir de distâncias de controle e mede o erro em outros pares de pontos. Ele minimiza a soma dos quadrados de `escala × distância no modelo − referência em metros`. A escala vem só das medidas de controle. O relatório dá a diferença com sinal para cada par, a mediana absoluta, o pior erro e o resultado do critério de 5 cm na mediana. Para a origem e a orientação, o registro no referencial da sala ainda exige correspondências 3D. [Mínimos quadrados no NIST](https://www.itl.nist.gov/div898/handbook/pmd/section4/pmd431.htm) · [Controles e referências independentes no USGS](https://www.usgs.gov/ngp-standards-and-specifications/lidar-base-specification-data-processing-and-handling-requirements) · [Alinhamento no COLMAP](https://colmap.github.io/faq.html#geo-registration)

```bash
node scripts/validar-medidas-galeria.mjs tests/dados/medidas-galeria-sinteticas.json
node --test tests/medidas-galeria.mjs
```

Para preparar uma ficha, copie `tests/dados/medidas-galeria-sinteticas.json`. Preencha `unidadeModelo` com a unidade da exportação e `pontosModelo` com os IDs e as coordenadas XYZ dos mesmos pontos na captura, antes da conversão para metros. Em `controles` e `verificacoes`, use os campos `id`, `de`, `ate` e `metros`. Reserve pelo menos quatro pontos de controle e seis distâncias de verificação sem pontos de controle. Distribua os pontos pela sala e por alturas diferentes. Registre à parte o instrumento e as condições do levantamento. Use `origem: "campo"` para referências levantadas no espaço e confira se cada ID identifica um ponto físico distinto.

O programa lê o JSON local, escreve o relatório na saída padrão e encerra com código 1 para entrada inválida. Uma mediana acima do limite produz um relatório válido com `medianaDentroDoLimite: false`. Nos ensaios sintéticos, o campo `geometriaFisica` registra `nao-medida`.

### Sala de teste

`gaussian-splatting/sala.html` abre a planta e oferece o GLB sob demanda. Os links das três estações preservam a obra selecionada ao abrir a sala. A planta e `scripts/gerar-sala-piloto.mjs` usam `gaussian-splatting/dados/sala-piloto.json`. A origem `[0, 0, 0]` é o canto esquerdo do fundo no nível do piso. Na planta, X cresce à direita e Z cresce em direção à entrada. Y é a altura. O azimute zero aponta para −Z e o ângulo positivo segue a rotação em torno de +Y. As zonas incluem as bordas mínimas e excluem as máximas. [Unidades e eixos glTF](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#coordinate-system-and-units) · [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html)

O modelo tem piso, paredes, vão de entrada e três pedestais. Cada pedestal parte de um nó de estação no piso com a mesma posição usada pelo marcador 2D. As esculturas continuam acessíveis pelo visualizador original. A sala é fictícia e o link do apartamento abre a captura de demonstração em sua própria vista. O registro de ambos no espaço físico da exposição depende das medidas de campo.

### Movimento da câmera

Depois de abrir a sala em 3D, toque em “Usar movimento do celular”. O botão solicita permissão no próprio gesto quando o navegador exige. A primeira leitura com direção estável calibra o aparelho na vista atual. O giro e a inclinação passam a controlar a órbita em torno da sala. A direção frontal permanece equivalente quando o celular gira no plano da tela, permitindo alternar entre retrato e paisagem. [Eixos do aparelho no W3C](https://www.w3.org/TR/orientation-event/#deviceorientation) · [Permissão por gesto](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static)

“Parar movimento do celular”, restaurar a vista ou ocultar a página encerram a leitura. Se a API faltar, a permissão for recusada ou o aparelho não der uma amostra utilizável em três segundos, a vista volta ao toque e ao teclado. Um aparelho parado pode ficar sem emitir eventos durante o modo ativo. Se o navegador entregar dados inválidos, o prazo começa de novo. As leituras servem à vista local da sala e não são enviadas pela rede.

### Mapa de circulação simulado

O painel da sala usa os mesmos limites X e Z da planta. Cada simulação autorizada conta a primeira zona confirmada e as mudanças de zona. Amostras repetidas de uma zona geram uma única entrada. Uma posição desconhecida interrompe a ligação entre zonas. Se a próxima amostra retomar a mesma zona, a entrada continua sendo única. Se retomar em outra, registra-se a nova zona sem inferir a passagem pelo trecho desconhecido.

A opção “Visita remota” e a recusa deixam a contagem em repouso. Parar, fechar o painel ou ocultar a página preserva os totais confirmados até o instante da interrupção. Para simular de novo, é preciso nova autorização. “Limpar contagens” e recarregar a página zeram os totais. O mapa traz valores numéricos junto à cor e uma tabela de passagens direcionais. [Visibilidade da página](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) · [Cancelamento do temporizador](https://developer.mozilla.org/en-US/docs/Web/API/Window/clearTimeout) · [Cor e rótulos na WCAG](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color)

### Referência visual de posição

Na sala, “Testar localização por marcador” abre imagens sintéticas geradas com uma câmera Three.js de posição conhecida. O laboratório usa um QR dedicado na parede do fundo, com centro em `[4, 1.45, 0]` m e lado codificado de 24 cm, excluída a margem branca. O SVG mede 31,68 cm de lado com a margem. Para o ensaio físico, imprimir a 100% em papel A2 ou em folhas montadas e conferir o lado codificado com uma régua. O lado, o centro e o azimute estão em `dados/sala-piloto.json`.

O jsQR lê os quatro cantos do símbolo. O estimador usa os parâmetros da câmera e a homografia da placa para recuperar posição e orientação no referencial da sala. A UI exibe a posição em metros, o rumo na planta e o desvio horizontal em relação à referência sintética. Leitura ausente, QR de obra, forma degenerada ou erro de reprojeção acima de 3 px deixam a posição desconhecida. A reprojeção mede o ajuste aos cantos observados. A comparação com a posição conhecida mede o erro no piso. [Cantos retornados pelo jsQR](https://github.com/cozmo/jsQR/blob/master/src/index.ts) · [Homografia e pose no OpenCV](https://docs.opencv.org/5.0/examples/samples_cpp_tutorial_code_features_homography_decompose_homography_cpp.html)

Para o ensaio físico, medir o marcador, sua posição e seu azimute, calibrar os parâmetros internos e a distorção da câmera na resolução usada e registrar checkpoints medidos separadamente. A faixa, a iluminação, a oclusão, a precisão do GPS e o comportamento em Safari iOS e Chrome Android físicos seguem sem medição. O laboratório processa os quadros sintéticos no navegador e fica fora da contagem de circulação. Em campo, a geolocalização pode ser avaliada à parte para a proximidade do prédio, confrontando a precisão reportada com referências externas. [Precisão da geolocalização](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationCoordinates/accuracy)

## Critérios do piloto

As metas abaixo são propostas iniciais para uma sala e devem ser verificadas em campo. O apartamento público serve para testar renderização e interface. A escala física e a localização dependem de acesso ao local e às medidas de referência.

| Critério | Evidência para aprovar |
| --- | --- |
| QR, obra e galeria | Três estações de teste abrem a obra esperada em Safari iOS e Chrome Android. A obra e a navegação por toque funcionam ao recusar todos os sensores. Validar também ID desconhecido e abertura remota. Fluxo implementado e exercitado no Chromium com viewport móvel. A leitura física e os dois navegadores em aparelhos reais seguem pendentes. |
| Geometria | Testar pelo menos seis medidas independentes distribuídas entre paredes e vãos. Meta provisória de erro absoluto mediano ≤ 5 cm. Registrar também o pior erro e a unidade usada. A sala fictícia passou no teste de seis medidas e projeção das estações com tolerância de 1 mm. O ensaio separado de escala recuperou 0,5 m por unidade do scan e encontrou mediana de 2,5 cm e máximo de 7 cm em referências sintéticas. Medidas da instalação física pendentes. |
| Orientação da câmera | A vista só responde ao sensor após ativação por gesto. A primeira amostra preserva a vista. A mudança de retrato para paisagem preserva a direção se o aparelho girar em torno do eixo frontal. Recusa, falta de sinal e encerramento deixam o controle manual disponível. Validado com eventos simulados. Safari iOS e Chrome Android físicos pendentes. |
| Localização | Percurso marcado em campo com pelo menos 20 verificações. Meta provisória de ≥ 90% das zonas confirmadas corretas, com ≥ 80% de cobertura dos checkpoints e erro horizontal p90 ≤ 1 m onde houver pose. Contar trechos desconhecidos na cobertura e anotar duração sem posição confiável. Em simulação, o QR de 24 cm produziu 20 poses em 25 quadros e acertou 19 das 20 zonas. O ensaio de campo está pendente. |
| Mapa e consentimento | A visita fictícia gera quatro entradas e três passagens. A perda de posição preserva as quatro entradas e reduz as passagens para duas. Abertura remota, recusa e sessão encerrada geram zero novas contagens. Validado no Chromium emulado e em testes de lógica. A coleta de campo está fora desta simulação. |
| Desempenho móvel | No Chromium emulado, a página da obra ficou utilizável em 494 ms após navegar pela URL do QR, a planta em 523 ms após “Ver galeria” e a sala em 653 ms após “Abrir sala em 3D”. O RAD atingiu 2,63 s e 1,67 MB de mediana do botão do scan ao primeiro frame. A leitura óptica, a fluidez em GPU e os aparelhos físicos seguem sem medição. |

### Verificação na galeria física

1. Ler os três QR codes impressos com a câmera nativa de um iPhone e de um Android. Em Safari iOS e Chrome Android, anotar aparelho, versão, rede, tempo até a obra ou a planta utilizável e resultado ao recusar permissões. Conferir a estação, o gesto de toque, o crédito do scan e o comportamento ao alternar retrato e paisagem.
2. Fixar a escala e a origem da captura com os pontos de controle. Usar a ficha e o script de conferência para verificar pelo menos seis distâncias independentes entre paredes e vãos e registrar mediana e pior erro absoluto em metros. Coletar os pares de verificação fora do ajuste.
3. Medir o QR de pose e sua montagem, calibrar a câmera do aparelho e conferir pelo menos 20 pontos de piso medidos à parte. Registrar erro horizontal, zona esperada, zona estimada ou posição desconhecida. Avaliar GPS somente como experimento separado de proximidade do prédio. O painel de circulação continua em modo simulado durante a verificação do piloto.

## Referências e amostras

| Fonte | Uso no experimento |
| --- | --- |
| [Spark](https://sparkjs.dev/docs/) ([MIT](https://github.com/sparkjsdev/spark/blob/v2.4.0/LICENSE)) | Composição nativa com Three.js, suporte a SOG, SPZ e RAD e renderização por demanda. |
| [GaussianSplats3D](https://github.com/mkkellogg/GaussianSplats3D) ([MIT](https://github.com/mkkellogg/GaussianSplats3D/blob/main/LICENSE)) | Comparação com outra implementação Three.js que aceita `.ply`, `.splat` e `.ksplat`. O próprio mantenedor sugere Spark para novos projetos. |
| [SuperSplat](https://github.com/playcanvas/supersplat) ([MIT](https://github.com/playcanvas/supersplat/blob/main/LICENSE)) | Inspeção, limpeza e exportação das capturas. O [SuperSplat Viewer](https://github.com/playcanvas/supersplat-viewer) serve de referência para navegação e colisão com GLB ou voxels. |
| [Spark LoD](https://sparkjs.dev/docs/lod-getting-started/), [renderização por demanda](https://sparkjs.dev/docs/on-demand-rendering/) e [ajustes de desempenho](https://sparkjs.dev/docs/performance/) | Comparar a árvore calculada no navegador com RAD pré-processado e carregamento por partes. |
| [Three.js WebGLRenderer](https://threejs.org/docs/#api/en/renderers/WebGLRenderer) | Verificar requisitos de GPU, contadores de renderização e descarte de recursos. |

| Captura | Licença e uso |
| --- | --- |
| [Apartment](https://github.com/playcanvas/engine/blob/main/examples/assets/splats/apartment.sog), Stephane Agullo ([atribuição original](https://sparkjs.dev/radix/examples/sogs/catalog.ts.html)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cópia do SOG do PlayCanvas sem alterações, 661.466 splats e 8.379.050 bytes. SHA-256 `961aad67c47e6ee236bd3789978745da6b2ae6afe7f1a0863e05617ef03881d5`. |
| [Reading Room](https://superspl.at/scene/9d370db9), Ethan (`ethan3111`) | CC BY 4.0. Cerca de 5,7 milhões de splats. Candidato para avaliar streaming num ambiente fotografado. |
| [A Room](https://superspl.at/scene/3e754ea2), Parsa Mahdavi | CC BY 4.0. Cerca de 3 milhões de splats. Candidato para testar uma captura indoor a partir de vídeo 360°. |

O HTML carrega os arquivos do próprio site. O bundle minificado do [Spark 2.4.0](https://sparkjs.dev/releases/spark/2.4.0/spark.module.min.js) inclui WebAssembly e Web Workers. Três arquivos do [Three.js 0.180.0](https://cdn.jsdelivr.net/npm/three@0.180.0/) fornecem `WebGLRenderer` e `FullScreenQuad`. Os avisos de licença acompanham os arquivos em `vendor/`.

## Como medir

Sirva a raiz do repo e abra `/gaussian-splatting/`. O benchmark usa Playwright e pode executar com Chromium do sistema. Instale `playwright` fora do repositório ou use uma instalação existente.

```bash
python -m http.server 3000
# Em outro terminal, na raiz do repositório:
node tests/gaussian-splatting.mjs
```

`SCAN_BASE_URL` permite testar outra origem ou um subdiretório do GitHub Pages. `PLAYWRIGHT_MODULE` aceita o caminho absoluto de `index.mjs` de Playwright ou Playwright Core. Defina `CHROMIUM_EXECUTABLE` para usar um binário local. `SCAN_RESULTADOS` salva as capturas de cada perfil. Use `SCAN_SOFTWARE_GL=1` para repetir o teste com SwiftShader a 800 × 600 no desktop emulado e densidade de 0,5 nos dois perfis.

Para comparar os formatos, use `node tests/comparar-formatos-splats.mjs`. As URLs `/gaussian-splatting/?formato=sog` e `/gaussian-splatting/?formato=rad` mantêm câmera, controle de detalhe e orçamento de 120.000 splats no viewport móvel. A comparação alterna a ordem entre três contextos frios por formato, usa 25 Mbps e 80 ms no Chromium e mede do clique até a primeira renderização com splats. O giro de quatro segundos usa a mesma sequência de 12 passos. O teste conta o corpo da resposta SOG inteira, baixada pelo worker antes da exibição. Para o RAD, conta cada bloco de bytes recebido até a marca do primeiro frame, inclusive as partes ainda em trânsito. `SCAN_RESULTADOS` guarda três ângulos fixos de cada formato. [Eventos de rede do Chromium](https://chromedevtools.github.io/devtools-protocol/tot/Network/#event-dataReceived)

O RAD foi gerado a partir de `apartment.sog` com os eixos originais e o mesmo método TinyLoD do Spark no navegador. O conversor adicionou os nós da árvore e escreveu 852.873 splats, distribuídos por 14 arquivos RADC mais um cabeçalho. O conjunto ocupa 16.490.072 bytes. O cabeçalho tem 2.792 bytes. O servidor pode enviar o cabeçalho inteiro num HTTP 200 e servir as partes como arquivos estáticos. O visualizador limita o cache do apartamento a 16 páginas de 65.536 splats. [LoD e carregamento por partes](https://sparkjs.dev/docs/lod-getting-started/) · [Opções do renderizador Spark](https://sparkjs.dev/docs/spark-renderer/) · [Conversor do Spark 2.4.0](https://github.com/sparkjsdev/spark/blob/v2.4.0/rust/build-lod/src/main.rs)

Para regenerar, use Rust 1.100.1 e o commit `ffe210dc0a45d0515a06c9235878108112827d61` do Spark (tag `v2.4.0`). Em `spark/rust`, compile com `cargo build --locked --release --package build-lod --no-default-features`. Copie o SOG para uma pasta temporária e rode `target/release/build-lod --quick --rad-chunked /caminho/temporario/apartment.sog`. A saída fica ao lado do arquivo de entrada. O cabeçalho inclui os tempos de processamento registrados pelo conversor.

Na rota experimental, “Explorar scan” abre o RAD por padrão. “Usar arquivo SOG (8,4 MB)” fica disponível antes de abrir o scan e reaparece se a abertura falhar. A URL preserva a galeria e a estação selecionadas. A planta e a sala GLB podem ser abertas a partir da obra sem baixar nenhum dos formatos.

`node tests/gaussian-splatting.mjs` valida o acesso pelo rodapé no desktop, a abertura e o toque pela rota QR em viewport móvel, a malha na mesma cena e a recuperação após falha. O toque no rodapé variou na emulação. A verificação móvel cobre a entrada da estação e os controles do scan.

Para testar a entrada pelo QR, abra `/#qr-codes` na raiz servida e use a seção “Estações da exposição piloto”. Na prévia, informe o endereço HTTPS da própria prévia no campo “Endereço do site” para gerar os QRs que apontam para ela. O comando `node tests/exposicao.mjs` valida os destinos, as referências métricas, a navegação da sala e a recuperação após erro do GLB. Use `VERIFICAR_MODELO=1` para exigir carregamento do GLB de Clara Camarão. `THREE_LOCAL` aceita o diretório da instalação local de `three@0.170.0` para o visualizador original durante o teste. Após editar a definição métrica, regenere a sala com `node scripts/gerar-sala-piloto.mjs`.

`node tests/medir-abertura-exposicao.mjs` executa três contextos frios por estação no Chromium a 393 × 852 e com rede emulada de 25 Mbps e 80 ms. A partir da URL já decodificada do QR, mede até o título, a foto e os links da obra estarem disponíveis. Depois mede da navegação pelo link “Ver galeria” até a planta com a estação selecionada e do toque em “Abrir sala em 3D” até o canvas com os controles disponíveis. As marcas são feitas no navegador, no quadro seguinte à mudança de estado da interface. A soma dos três trechos exclui a leitura óptica, a espera entre gestos e a abertura dos modelos 3D individuais. O teste verifica a ausência de pedidos de sensores, splats e modelos de escultura nesse percurso e mede o início do único download GLB da sala. [Navigation Timing](https://www.w3.org/TR/navigation-timing-2/) · [Resource Timing](https://www.w3.org/TR/resource-timing/) · [Emulação do Playwright](https://playwright.dev/docs/emulation)

Hipótese da rodada 7. Buscar o GLB no mesmo gesto que inicia a importação do visor permite baixar a sala durante a carga do código. A meta do ensaio é antecipar o início do GLB em pelo menos 80 ms na mediana, mantendo um único download após o gesto e controle manual disponível. O visor recebe o GLB como `ArrayBuffer` e usa a pasta do modelo como base para o `parseAsync`. [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html#parseAsync)

Medianas dos nove ensaios frios por versão. A base é o commit `7c4d44d`. As duas colunas usam a mesma versão do teste, Chromium 156.0.8078.79, SwiftShader, densidade de 0,5 e servidor HTTP local.

| Trecho da visita | Base | GLB em paralelo |
| --- | ---: | ---: |
| URL do QR até a página da obra utilizável | 512 ms | 494 ms |
| Navegação até a planta utilizável | 519 ms | 523 ms |
| Botão até o início do pedido do GLB | 592 ms | 1 ms |
| Botão até a sala 3D utilizável | 741 ms | 653 ms |
| Mediana da soma dos três trechos por visita | 1.803 ms | 1.670 ms |

Abra “Simular circulação por zona” na sala, escolha o percurso e toque em “Autorizar e simular”. `node tests/contagem-simulada.mjs` testa as regras de agregação. `node tests/exposicao.mjs` também verifica o painel no navegador com relógio controlado.

`node tests/pose-marcador.mjs` testa projeções analíticas com referência conhecida. `node tests/laboratorio-pose.mjs` abre o laboratório, verifica os casos sem posição, confere a escala do SVG e mede a diferença entre dois tamanhos de marcador nos mesmos 25 quadros sintéticos.

Registre navegador, GPU, viewport, perfil, servidor, cache e condições de rede. Para abertura fria, use um novo contexto em cada execução e meça do clique até o primeiro frame com splats. Para fluidez, registre o p95 dos intervalos de `requestAnimationFrame` durante o mesmo giro de quatro segundos. Com menos de 20 intervalos, registre o maior intervalo observado. Registre bytes do scan e, ao comparar formatos, inclua quantos bytes chegaram antes do primeiro frame. Repita pelo menos três vezes para confirmar uma melhoria de desempenho e use a mediana. As vistas fixas e o trajeto devem ser os mesmos ao comparar qualidades.

## Rubrica de 100 pontos

| Critério | Pontos | Como pontuar |
| --- | ---: | --- |
| Integração | 25 | 10 pela rota validada a partir da home, 10 pela malha e pelos splats na mesma cena e 5 pela ausência de requisições do scan e renderer até abrir o experimento. |
| Imagem e navegação | 25 | 10 pelo enquadramento e orientação verificados visualmente, 10 pela navegação e reinício no desktop e 5 pelo gesto e controles em viewport móvel. |
| Carregamento | 20 | 5 por medir os bytes, 5 pelo primeiro frame em até 3 s no desktop com GPU e rede de 25 Mbps/80 ms e 10 por conseguir o primeiro frame progressivo com até 4 MB do scan sem perda visível no fim da carga. |
| Fluidez | 20 | 10 por p95 ≤ 33,4 ms no desktop com GPU e 10 por p95 ≤ 50 ms num celular físico no perfil leve. A emulação serve para comparar alterações, com registro separado. |
| Recuperação e licença | 10 | 5 por uma nova tentativa bem-sucedida após interromper o download e 5 por crédito, origem e licença visíveis. |

Registre a pontuação comprovada e indique o que ficou sem medição. Uma meta de saída para o protótipo é 85/100 com integração e licenciamento completos. A validação em GPU e celular depende de dispositivos disponíveis e deve constar no diário quando pendente.

## Ciclo por rodada

1. Leia a última rodada e o diff da branch. Escolha a meta com maior impacto ainda pendente e escreva uma hipótese com limiar de aceitação.
2. Consulte uma referência primária e reproduza a base. Mude uma variável, como orçamento de splats, limite de resolução, formato ou pré-processamento.
3. Repita a mesma medição. Confira a vista inicial, o trajeto, a sobreposição com a malha, a página inicial e o comportamento ao falhar o scan.
4. Registre evidência, pontuação, limites e decisão. Mantenha mudanças com ganho comprovado ou que corrijam uma falha observada. Se nenhuma hipótese avançar na rodada, registre o resultado e siga para a próxima.

Prioridades das próximas rodadas:

1. Vínculo QR → estação → obra e galeria implementado na rodada 1. Usar as três estações de teste para conferir os destinos em Safari iOS e Chrome Android quando houver aparelhos disponíveis.
2. Sala de teste com metros, zonas e GLB implementada na rodada 2. Usar as referências físicas para calibrar uma captura da exposição quando houver acesso ao local.
3. Orientação opcional, parada e alternativa por toque implementadas na rodada 3. Conferir a permissão nativa e a resposta do sensor em Safari iOS e Chrome Android quando houver aparelhos disponíveis.
4. Mapa de circulação e trajetos fictícios implementados na rodada 4. Verificar o painel em aparelhos físicos quando disponíveis.
5. Referência visual de pose exercitada no laboratório sintético na rodada 5. Em campo, medir o marcador físico, comparar o navegador com pontos independentes e verificar se a geolocalização fornece contexto externo útil.
6. SOG com LoD no navegador e RAD pré-processado comparados na rodada 6. Usar o RAD na visualização experimental sob demanda, com opção SOG. Medir o p95 em GPU e no celular e o tempo até a planta e o GLB a partir do QR.
7. Critérios do piloto auditados em laboratório na rodada 7. Seguir o roteiro de campo para a leitura dos QR codes impressos, o ensaio em aparelhos reais e as referências físicas da galeria.
8. A conferência de escala e distâncias foi exercitada com dados sintéticos na rodada 8. Repetir com referências da galeria e registrar a transformação de origem e orientação quando a captura e o levantamento estiverem disponíveis.

## Diário de rodadas

| Rodada | Hipótese e mudança | Ambiente e medições | Score e decisão |
| --- | --- | --- | --- |
| 0 | Spark em uma rota do Viniverso com SOG local, LoD gerado em worker, câmera interna e renderização por demanda. A orientação segue o exemplo SOG do Spark. | Chromium 156.0.8078.79, SwiftShader, HTTP local, cache frio, densidade 0,5. Desktop 800 × 600: 3,94 s até o primeiro frame. Móvel emulado 393 × 852: 3,63 s. O scan baixou 8.379.050 bytes. O giro coletou três intervalos por perfil e não sustentou um p95 útil. Maiores intervalos de 4,75 s no desktop e 3,50 s no móvel emulado. Rota, malha, gesto, recuperação e CSP verificados. | **65/100** = integração 25 + imagem e navegação 25 + carregamento 5 + fluidez 0 + recuperação e licença 10. Medições em GPU e celular físico pendentes. Usar esta versão como base para comparar o carregamento progressivo de RAD. |
| 1 | A versão inicial tinha links para os modelos avulsos. A rodada exigiu que três QRs válidos abrissem a obra e dessem acesso à galeria com os sensores indisponíveis. O gerador e a página de entrada usam o mesmo catálogo de estações. | Chromium 156 em viewport móvel 393 × 852, na raiz e no subdiretório do GitHub Pages. Três QRs decodificados das imagens com jsQR. Os três destinos exibiram as fotos e os links esperados. O GLB de Clara Camarão foi carregado no visualizador original. Toque e recuperação para ID ausente, repetido ou desconhecido verificados. A abertura dos destinos fez zero pedidos de sensor e deixou o download do scan e do modelo para o clique. O teste do scan confirmou imagem, toque e recuperação após falha de download. | QR aprovado no teste de navegador. A leitura do papel e o piloto em Safari iOS e Chrome Android físicos seguem pendentes. O renderizador segue com **65/100**. A próxima tarefa é a sala de teste em metros, com zonas e GLB simplificado. |
| 2 | Antes da rodada, o link da galeria abria somente a captura de demonstração. A hipótese era que a planta e o GLB da sala fictícia representariam as mesmas dimensões e estações com desvio de até 1 mm. | Chromium 156.0.8078.79, SwiftShader, loopback; 393 × 852 emulado, com captura visual também a 1260 × 900. Seis medidas conhecidas do GLB passaram: largura 8 m, profundidade 6 m, paredes 3,2 m, vão 1,6 × 2,2 m e diagonal 10 m. Os três marcadores coincidiram com a projeção dos nós do GLB, dentro de 1 mm. O arquivo de 3.152 bytes passou no validador Khronos com zero erros e avisos. Seleção, toque, visita sem sensores e recuperação de falha do GLB passaram. | A sala ficou integrada aos três caminhos dos QR codes. A precisão foi verificada no modelo fictício. A calibração no espaço físico e os testes em aparelhos reais estão pendentes. A rubrica do scan segue em **65/100**. A próxima tarefa é a orientação opcional pelo celular. |
| 3 | A sala respondia a toque e teclado. A hipótese foi que os eventos de orientação controlariam o giro e a inclinação sem mover a vista inicial nem introduzir salto ao girar o aparelho no plano da tela. | Chromium 156.0.8078.79, SwiftShader e loopback. Eventos simulados em retrato 393 × 852 e paisagem 852 × 393. O teste comparou a imagem em cada posição e simulou permissão concedida em gesto, recusa, API ausente, ausência e perda de amostra, interrupção pelo usuário ou ao ocultar a página e concessão tardia após cancelamento. O toque e o teclado voltaram após a parada. Foram feitas zero requisições durante o teste de movimento. | O teste emulado passou. Sensores e permissões nativas em aparelhos físicos ainda não foram medidos. **65/100** segue como referência do renderizador de splats. A próxima tarefa é simular trajetos e exibir contagens agregadas por zona. |
| 4 | A planta anterior mostrava as três zonas, sem contagens. A hipótese foi registrar a sequência Entrada, Ala oeste, Ala leste e Entrada como quatro entradas e três passagens. Inserir uma lacuna antes da Ala leste deve produzir duas passagens, mantendo as quatro entradas. | Três testes de lógica em Node e teste no Chromium 156.0.8078.79, SwiftShader, 393 × 852 e loopback. Confirmados os dois totais, o descarte de amostras após interrupção, recusa e visita remota, bem como o reinício após recarregar. Durante a simulação, zero requisições e zero novos pedidos de sensores. | Mapa aprovado com dados fictícios. A precisão em campo e os navegadores móveis físicos seguem pendentes. O renderizador de splats tem referência de **65/100**. A próxima tarefa é testar a pose por referência visual. |
| 5 | Com os mesmos 25 enquadramentos, um QR de lado maior deveria ampliar a cobertura sem ultrapassar 1 m de erro horizontal no p90 aceito. O ensaio usou quadros sintéticos de 1280 × 800 sem distorção, câmera com fx e fy de 1.100 px e Z de 0,9 a 4,8 m. | Chromium 156.0.8078.79, viewport móvel emulado de 393 × 852, e três testes analíticos em Node. Com 14 cm, 9/25 poses e 6/9 zonas corretas, com p90 de 0,73 m. Com 24 cm, 20/25 poses e 19/20 zonas corretas, com p90 de 0,62 m e máximo de 0,83 m. Cinco casos ficaram desconhecidos e um caiu na zona errada. QR de obra e quadro sem marcador ficaram desconhecidos. SVG conferido em 240 mm de lado codificado. | Escolhidos 24 cm para o ensaio de campo. Os números se referem à câmera sintética. Calibração, precisão física e GPS seguem sem medição. A referência de **65/100** pertence ao renderizador de splats. A próxima tarefa é comparar SOG e RAD. |
| 6 | Para o mesmo apartamento e orçamento de 120.000 splats, o RAD em partes deveria exibir o primeiro frame com até 4 MB do scan, pelo menos 20% antes do SOG e sem perda visível ao estabilizar nas três vistas fixas. | Três repetições de cada formato no Chromium 156.0.8078.79, SwiftShader, 393 × 852 emulado, densidade de 0,5, HTTP local e rede emulada de 25 Mbps com 80 ms. Medianas SOG → RAD de 7,92 → 2,63 s e 8,38 → 1,67 MB até o primeiro frame. O giro terminou com 8,38 → 13,98 MB transferidos. As três vistas de 181 × 261 px ficaram visualmente equivalentes nesse perfil. A diferença média por canal RGB nas vistas foi de 0,29 a 0,82 numa escala de 0 a 255. | RAD escolhido para abertura progressiva, com SOG disponível por consumir menos dados durante o percurso. Cada giro teve só 3–8 intervalos. O p95 não foi calculado. Os maiores intervalos variaram de 1,92 a 3,58 s no SOG e de 1,97 a 3,83 s no RAD. Rubrica do renderizador **75/100** (integração 25, imagem e navegação 25, carregamento 15, fluidez 0, recuperação e licença 10). Tempo de abertura em GPU, fluidez em GPU, Safari iOS, Chrome Android e geometria em campo seguem sem medição. |
| 7 | A auditoria do percurso pelo QR testou se buscar o GLB junto com os módulos anteciparia o download em pelo menos 80 ms na mediana, com uma única requisição de modelo após o toque. | O GLB começou antes de terminar o download dos módulos em 9/9 ensaios após a mudança e em 0/9 na base. A sala ficou utilizável 88 ms mais cedo na mediana. As três estações requisitaram apenas um GLB de 3.152 bytes após o toque, com zero pedidos de sensor. Passaram também a recuperação do GLB, rotação por toque, regressão de circulação e orientação simuladas e pose do laboratório. | Mantida a mudança na sala. As seis medidas verificadas são as referências sintéticas do modelo fictício. Leitura de papel, GPS, geometria física, fluidez em GPU, Safari iOS e Chrome Android seguem sem medição. A pontuação de **75/100** da rodada 6 pertence ao renderizador de splats. |
| 8 | A partir de quatro pontos de controle sintéticos, o ajuste deveria recuperar 0,5 m por unidade do scan e preservar essa escala ao variar as seis referências de verificação. | O script recuperou a escala esperada. A mediana foi de 2,5 cm e o pior erro foi de 7 cm na largura do vão. Ao elevar as referências de verificação em 20 cm, a mediana chegou a 19 cm e reprovou o limite de 5 cm sem alterar a escala. Pares repetidos, pontos de controle reutilizados e entradas insuficientes foram recusados. A regressão web passou no Chromium 156.0.8078.79 com viewport móvel emulado. | A ficha reporta a escala e os desvios por par. Geometria da galeria, leitura em papel, pose física, GPS, Safari iOS, Chrome Android e fluidez em GPU seguem sem medição. **75/100** é a referência anterior do renderizador de splats. |

A URL da estação preserva o subdiretório do site e usa parâmetros separados para galeria e estação. O leitor exige um valor único para cada parâmetro. [Construção de URL](https://developer.mozilla.org/en-US/docs/Web/API/URL/URL) · [Leitura de parâmetros repetidos](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams/getAll) · [Gerador QR usado pelo Viniverso](https://github.com/kazuhikoarase/qrcode-generator)
