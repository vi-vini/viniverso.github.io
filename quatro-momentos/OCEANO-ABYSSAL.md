# Laboratório de oceano da Baía da Traição

## Origem e escopo

Protótipo experimental para a cena 2 de **Quatro momentos da vida de Felipe Camarão**. O espectro JONSWAP/TMA, a FFT em cascatas, a espuma temporal e a estrutura dos passes foram adaptados de [ABYSSAL](https://github.com/squall01337/abyssal-ocean), por Sacha (@squall01337), sob licença MIT. A cópia do aviso está em `oceano-abyssal.LICENSE`.

Esta versão integra a simulação ao renderizador, à câmera, à luz, ao céu, ao terreno e à malha de água do jogo. Não inclui SSR, refração, bloom, ilha, malha radial, controles nem câmera subaquática do exemplo. Portanto é uma avaliação da **simulação espectral integrada**, não uma reprodução visual integral do vídeo.

## Como comparar

- Água atual: `/quatro-momentos/?q=leve&oceano=0`
- Protótipo FFT, duas cascatas de 128²: `/quatro-momentos/?q=leve&oceano=1`
- Variante de 256²: `/quatro-momentos/?q=leve&oceano=1&fft=256`

Inicie o jogo, escolha a cena 2 e compare o mesmo trecho. A opção só atua na cena B; caso WebGL2 ou `EXT_color_buffer_float` falte, a água anterior é mantida. A versão normal, sem `oceano=1`, continua com o material anterior. A branch experimental não altera as demais cenas.

## Referência e decisão da rodada (2026-12-06)

Referência: `main` em `fa219849a001b33251dc7784c49c7f92f2ee343a`. A água anterior usa ondas simples no vertex shader sobre a geometria da cena B, cerca de 50.475 triângulos. Os navios tinham uma oscilação senoidal independente. O kit original usa três cascatas, FFT de 512² no desktop por padrão e uma malha própria de aproximadamente 692 mil triângulos.

Mudança: duas cascatas (768 m e 121 m), FFT 128² por padrão, mesma geometria de água do jogo, altura nominal de -56,6 m, espuma histórica e espuma junto à costa a partir do mapa de alturas já gerado para o terreno. Uma sonda assíncrona de 8 × 1 pixels amostra a altura do espectro para os cinco navios no máximo quatro vezes por segundo. Os navios ainda mantêm a rotação oscilatória aproximada; o alinhamento completo de proa e popa fica para a próxima rodada.

Parâmetros principais: vento 6 m/s, direção 38°, fetch 100 km, profundidade 40 m, amplitude 0,55 e choppiness 1,1. A configuração 128² executa **34 passes de simulação por quadro**, mais um passe de sonda a cada 0,25 s quando há navios. A configuração 256² executa 38 passes por quadro. O piso calculado para os render targets da simulação é cerca de 2,5 MiB em 128² ou 10 MiB em 256², antes dos buffers do jogo e da sobrecarga do driver.

## Verificação e limites

- `node --check` dos módulos e `git diff --check`: sem erros.
- Chromium headless 1280 × 720 e perfil móvel emulado 390 × 844, ambos com **SwiftShader (GPU por software)**: a cena B abriu com o modo FFT ativo em 128² e sem erros de compilação após a correção do `gl_FragColor` no shader GLSL3.
- Na rota “O bote”, após aguardar a sonda assíncrona, os cinco navios receberam deslocamentos verticais distintos (-0,045; -0,216; -0,212; +0,026; +0,065 m). Sair para a cena 1 removeu os recursos do oceano; voltar à cena 2 os recriou sem erro no console.
- O teste visual da rota “O bote” confirma que a água é renderizada no cenário. O resultado é mais discreto que o ABYSSAL original: a malha atual tem pouca subdivisão para mostrar o relevo das ondas curtas e não há reflexo de objetos em SSR.
- Leituras de FPS com SwiftShader não representam desempenho de GPU física. Ainda não há aprovação de desempenho nem de aparência em Android/iPhone ou desktop com GPU real. As chamadas de desenho da cena variam com a oclusão e as árvores, por isso não se atribui uma diferença medida só à água nesta rodada.

Próximo teste: no mesmo aparelho físico e trecho da cena 2, medir p50/p95 do tempo real entre quadros, tempo GPU quando disponível, chamadas e memória com `oceano=0`, `oceano=1` e `fft=256`. Depois, experimentar densidade maior **somente perto da câmera** sem perder a máscara de costa, ajustar cor/espuma com direção de arte e amostrar proa e popa dos navios para inclinação coerente. Só considerar a troca definitiva se a aparência for aprovada e a queda de desempenho for aceitável no celular de referência.
