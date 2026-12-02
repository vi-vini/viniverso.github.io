# Gaussian Splatting no Viniverso

## Objetivo

Explorar um espaço real no navegador e renderizar a captura junto com objetos Three.js na mesma câmera e no mesmo canvas. A prova inicial usa um apartamento. Para um gêmeo virtual navegável, a próxima etapa é alinhar escala, piso e pontos de referência e adicionar uma malha de colisão ou voxels medidos separadamente.

A rota `gaussian-splatting/` tem seu próprio import map com Three.js r180, versão usada no início rápido do Spark 2.4.0. O visualizador atual do Viniverso usa r170. `camada-splats.js` recebe a cena e o renderizador do ambiente que a chama. Para integrar diretamente a camada no Metaverso V, primeiro valide a atualização de Three.js com GLTFLoader, Meshopt, BVH, materiais, câmera e efeitos daquela rota.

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

Ordem inicial de trabalho:

1. Medir o custo de gerar a árvore LoD no navegador e comparar com a árvore RAD pré-processada. Registrar separadamente início da visualização e fim da carga.
2. Comparar os perfis de resolução e orçamento com os mesmos pontos de vista e validar em hardware real quando disponível.
3. Medir uma captura de vários milhões de splats com streaming. Documentar uso de memória e efeito de trocar o ângulo rapidamente onde a ferramenta permitir.
4. Testar uma malha GLB de colisão simplificada e alinhar piso e escala para o uso como gêmeo virtual. Validar profundidade e navegação antes de integrar no Metaverso V.

## Diário de rodadas

| Rodada | Hipótese e mudança | Ambiente e medições | Score e decisão |
| --- | --- | --- | --- |
| 0 | Spark em uma rota do Viniverso com SOG local, LoD gerado em worker, câmera interna e renderização por demanda. A orientação segue o exemplo SOG do Spark. | Chromium 156.0.8078.79, SwiftShader, HTTP local, cache frio, densidade 0,5. Desktop 800 × 600: 3,94 s até o primeiro frame. Móvel emulado 393 × 852: 3,63 s. O scan baixou 8.379.050 bytes. O giro coletou três intervalos por perfil e não sustentou um p95 útil. Maiores intervalos de 4,75 s no desktop e 3,50 s no móvel emulado. Rota, malha, gesto, recuperação e CSP verificados. | **65/100** = integração 25 + imagem e navegação 25 + carregamento 5 + fluidez 0 + recuperação e licença 10. Medições em GPU e celular físico pendentes. Usar esta versão como base para comparar o carregamento progressivo de RAD. |
