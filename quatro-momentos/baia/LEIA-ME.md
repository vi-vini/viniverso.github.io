# Costa da cena 2 por código (experimento)

Falésias, areia, pedras, mar, mata e céu da Baía da Traição, a partir da praia de Cotovelo (`experimentos/falesias-cotovelo`, branch `experimento/rochas-geolojs`). Substitui o relevo e a água exportados do Unity **só na cena 2**. `?costa=antiga` volta ao anterior.

## O que muda
- **A chegada das caravelas**: a câmera começa no alto do promontório e avança 26 s até a beira. Antes ela olhava para o morro, com folhas na frente.
- **Navios**: vêm do largo e param na baía. São os mesmos modelos, em posições fixas (`NAVIOS` em `baia.js`), com sombra e espuma no casco.
- **O encontro** e **O bote**: câmera e esculturas não mudaram. O chão a até 5 m do encontro é o original.
- **Luz**: manhã clara, para bater com as fotos. Antes era pôr do sol. Fica em `luzBaia()`, no `index.html`.
- As árvores antigas da cena não são carregadas. Não pus coqueiros: a presença deles ali em 1625 está **a conferir**.

## Comparação das águas
Mesma máquina (GPU por software), 390×844, pixel 1, qualidade leve. Mediana do tempo entre quadros da **cena inteira**, em ms. Só serve para comparar.

| Versão | Abertura | Olhando o mar | Observação |
|---|---|---|---|
| Unity, facetas | 250 | 33 | A mais barata no mar; não tem praia nem espuma |
| FFT (`experimento/oceano-baia-abyssal`) | 278 | 67 | Onda mais correta em mar aberto; 34 passes por quadro; precisa de `EXT_color_buffer_float` |
| Esta | 104 | 55 | Um plano, sem passe extra; ondas e espuma seguem a praia |

A abertura antiga é lenta por causa da folhagem na frente da câmera; o ganho ali não vem só da água.

Decisão proposta: usar esta. Da FFT vale trazer depois a ondulação de mar aberto, assada numa textura que se repete, em vez de calculada a cada quadro.

## Conferido
Cenas 1, 2 e 3 em sequência, ida e volta repetida (texturas estáveis: 22 na cena 1, 27 na 2), qualidade leve e alta, 1280×720 e 390×844, sem erro de console. **Celular e RTX: não medido.** Cena 4 não foi aberta neste teste.
O jogo já deixava 6 geometrias na memória a cada volta entre cenas; continua igual.

## Malhas leves da cena 2 (refeitas em 29/12/2026)

A `cena-b.glb.wasm` antiga dividia mal os triângulos: dois bonecos tinham cerca de 390 mil cada, um dos personagens ficou com 1.168
e o bote com 11. Por isso apareciam rasgados e o bote sumia. Isso já vinha da versão que está na main.

- `ferramentas/malha-leve/refaz.mjs` lê as originais de `jogo/hdn/b/` e reduz cada peça com o meshoptimizer, com orçamento por figura:
  16 mil no encontro, 30 mil nas duas do bote, até 48 mil para os dois vigias juntos; o bote fica inteiro (15 mil).
- Cena inteira: de 1,93 milhão para 503 mil triângulos nas figuras e navio; arquivo de 13,9 MB para 4,4 MB.
- `cena-b.ao.wasm` e `hdn/cena-b.nl.wasm` acompanham a malha nova (dependem da contagem de vértices).
- Topo da falésia: clareira e chão ajustado em volta dos dois vigias (`VIGIAS` em `baia.js`).

As originais em alta não mudaram.
