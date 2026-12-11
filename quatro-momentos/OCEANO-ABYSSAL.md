# Laboratório de oceano da Baía da Traição

## Origem e escopo

Protótipo experimental para a cena 2 de **Quatro momentos da vida de Felipe Camarão**. O espectro JONSWAP/TMA, a FFT em cascatas, a espuma temporal e a estrutura dos passes foram adaptados de [ABYSSAL](https://github.com/squall01337/abyssal-ocean), por Sacha (@squall01337), sob licença MIT. A cópia do aviso está em `oceano-abyssal.LICENSE`.

Esta versão integra a simulação ao renderizador, à câmera, à luz, ao céu, ao terreno e à malha de água do jogo. Não inclui SSR, refração, bloom, ilha, malha radial, controles nem câmera subaquática do exemplo. Portanto é uma avaliação da **simulação espectral integrada**, não uma reprodução visual integral do vídeo.

## Como comparar

- Água atual: `/quatro-momentos/?q=leve&oceano=0`
- Protótipo FFT, duas cascatas de 128²: `/quatro-momentos/?q=leve&oceano=1`
- Variante de 256²: `/quatro-momentos/?q=leve&oceano=1&fft=256`
- Apresentação direta da cena 2, com câmera sobre o mar: `/quatro-momentos/?mostra=mar&q=leve&oceano=1&nuvens=4`
- Comparação na mesma apresentação com a água antiga: troque apenas `oceano=1` por `oceano=0`.

Prévia pública independente, sem alterar o jogo publicado: [abrir a cena 2](https://felipe-camarao-mar-experimental.meshedzinnia16.chatgpt.site/quatro-momentos/?mostra=mar&q=leve&oceano=1&nuvens=4). O Site usa o código da branch no commit `58c6b80` e busca as malhas e os áudios existentes no site principal. Se esses assets mudarem na `main`, a prévia também poderá mudar. O navegador Cloud desta sessão desativa WebGL; a página e os arquivos respondem sem login, mas a interação precisa ser confirmada em Chrome/Safari com WebGL ativo.

Sem `mostra=mar`, inicie o jogo, escolha a cena 2 e compare o mesmo trecho. Com `mostra=mar`, a cena 2 abre diretamente com uma aproximação lenta dos navios; **Explorar a cena** devolve a rota e os controles normais. A opção FFT só atua na cena B; caso WebGL2 ou `EXT_color_buffer_float` falte, a água anterior é mantida. A versão normal, sem `oceano=1`, continua com o material anterior. A branch experimental não altera as demais cenas.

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

## Rodada de apresentação e cor (2026-12-11)

**Pedido e referência.** Mostrar o oceano da cena 2 dentro do jogo, com a frota existente e uma câmera cinematográfica, em vez de um visualizador isolado. A referência visual provisória é a [prévia do ABYSSAL](https://github.com/squall01337/abyssal-ocean) indicada pelo usuário: água azul mais profunda, ondulações perceptíveis e luz quente perto do horizonte. A cor final ainda depende de uma referência de direção de arte aprovada para a Baía da Traição. O céu de `nuvens=4` é outro experimento e tem [registro próprio](NUVENS-BAIA.md).

**Mudança pequena.** `mostra=mar` salta para a cena 2 e enquadra a água e os navios com um movimento lento calculado por tempo real; o botão devolve a exploração. O shader FFT ganhou um azul mais profundo e uma reamostragem da cascata curta para mostrar ondulações perto da câmera. Essa reamostragem custa **uma leitura de textura por pixel de água**, sem novo passe FFT, nova malha ou novo asset. Uma célula de duas faces soltas da exportação Unity (`mesh_0_3#c`, perto de 235,69; -49,79; 32,25) foi ocultada na cena B porque formava um triângulo grande no céu; os navios permanecem no cenário. A água anterior continua disponível por `oceano=0`.

**A/B reproduzível.** Chromium 1280 × 720 e emulação móvel 390 × 844, perfil `q=leve`, cena 2, mesmo panorama `nuvens=3`, mesma semente 12453, mesmo arquivo de malha e câmera fixa. Desktop: posição `(175, -55,65, 143,33)`, yaw `-1,42`, pitch `-0,07`, FOV 60°. Móvel: `(172,65, -55,65, 143,33)`, yaw `-1`, pitch `-0,14`, FOV 66°. Só `oceano=0/1` mudou. Capturas:

| Perfil | Água anterior | FFT ajustada |
| --- | --- | --- |
| Desktop | [imagem](evidencias/mar-antigo-desktop.png) | [imagem](evidencias/mar-fft-desktop.png) |
| Móvel emulado | [imagem](evidencias/mar-antigo-mobile.png) | [imagem](evidencias/mar-fft-mobile.png) |

A água anterior aparece plana e verde na câmera baixa; a FFT oferece faixas de onda e azul mais profundo. Instantâneos de `renderer.info.render`: desktop **132 chamadas / 269.430 triângulos** (`oceano=0`) e **203 / 305.528** (`oceano=1`); móvel emulado **91 / 668.144** e **125 / 668.212**. A cena transmite células e muda a oclusão conforme a carga, então os totais de triângulos e a diferença total de chamadas não isolam o custo da água. O custo estrutural conhecido do modo 128² continua sendo 34 passes de simulação por quadro, além da leitura extra no shader. A variante de cor/ondulação não alterou esse número de passes.

Capturas da apresentação em movimento com `nuvens=4`: [desktop](evidencias/mar-cinema-desktop.png) e [móvel emulado](evidencias/mar-cinema-mobile.png).

**Validação e limites.** A abertura direta, a ativação do FFT, o panorama, o movimento de câmera, o botão de saída e o retorno à rota 2 foram observados no desktop e na emulação móvel. Após a saída, um arrasto por toque enviado pelo protocolo do Chromium mudou a orientação da câmera. A rota normal sem `mostra=mar` ainda abre a cena 1. O ambiente usa **SwiftShader, GPU por software**; essas capturas e contagens não demonstram FPS nem temperatura num celular físico. O resultado ainda não reproduz os reflexos, a refração, a translucidez nem a malha radial do ABYSSAL original; de perto, parte da água permanece lisa. A câmera de apresentação e a cor são opções de avaliação nesta branch, não uma troca da água publicada.

**Próxima rodada do oceano.** Mostrar estas imagens para aprovação da direção de cor, depois medir no mesmo Android/iPhone real o tempo p50/p95 de quadro, memória e aquecimento, com `oceano=0/1` no mesmo percurso. Se o custo for alto, testar atualização da FFT em cadência menor ou uma cascata simplificada e comparar a aparência antes de aceitar a substituição. A revisão das nuvens segue separadamente em `NUVENS-BAIA.md`.
