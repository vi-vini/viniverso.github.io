# Pedra e tempo (experimento)

Rochas geradas por semente que envelhecem enquanto a pessoa segura o dedo nelas. Fora do menu do site.
Feito para **celular em pé** primeiro; no computador a composição abre para os lados.

- `?expo`: sem botões; depois de 12 s sem toque o tempo passa sozinho e a pedra troca.
- `?medir`: mostra p50/p95, chamadas e triângulos.
- `#forma,semente,tempo`: endereço que guarda a pedra (ex.: `#colunas,42,0.80`). A mesma semente tem proporções diferentes em pé e deitado.

Base: three 0.170, WebGL2, sem build. As pedras vêm do GeoloJS (MIT, commit 721c06d), só a função `compile`, em `geolojs.min.js` (176 KB). O material e a cena são nossos: o material do GeoloJS exige three mais novo.

Refazer o pacote: arquivo com `export {compile} from '<GeoloJS>/src/index.js'` e `esbuild entrada.js --bundle --minify --format=esm`.

Testado em Chrome sem tela com GPU por software, 1280×720 e 390×844: sem erro de console. **Desempenho em celular e na RTX: não medido.**

Triângulos no detalhe de celular (inclui pedras soltas): arco 7.120, pilar 12.760, colunas 13.026, arenito 17.296, costa inteira 48.478.

Para o jogo: falésia e pedras da Cena 2, fundo de cenas, GLB pelo botão do computador.
