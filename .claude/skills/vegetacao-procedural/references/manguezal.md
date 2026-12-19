# Manguezal de mangue-vermelho (Rhizophora) — o que foi feito

Página: `manguezal/index.html` (branch `experimento/manguezal-procedural`). Partida: cópia do cajueiro.

## Referências

- 4 fotos de manguezal: rizóforos em arco saindo do tronco e se cravando na lama, arcos que soltam arcos novos (emaranhado baixo e denso), raízes claras e acinzentadas, lama clara, água barrenta rasa, copa baixa e densa de folhas ovais grossas e brilhantes, algumas amarelas.
- 3 prints do Plant Catalog Exporter ("Rhizophora Forest HD"): maturidade, saúde (Dying ↔ Thriving), Root/trunk width, angle, curving, tropism, Root/branch length, Tidal range, Leaf scale, poda (big branch pruned, small branch, random defoliation), densidade (big/average/small branch, small dead branch, twig, leaf, big root/trunk, spread, small root/trunk, root/branch, spread), seedlings (quantidade, spread, offset), presets "Tadpole" (plântulas) e "Hanging" (raízes aéreas penduradas). Só guia de nomes e efeitos.

## Nós do gerador

1. Planta: `mat` (escala tamanho, raízes e propágulos), `saude` (seca raminhos, desfolha, amarela).
2. Tronco (`nsTronco`): `height`, `thick`, `tInc` (inclinação até ~50°), `tCurv`, `susp` (base do tronco até 1,4 m acima da lama; embaixo, 3 a 5 pernas grossas).
3. Galhos (`nsGalhos`): simpodial, domo baixo (`CR`, teto e borda puxam para baixo e para dentro). `gGrand`, `gMed`, `gPeq`, `gAng`, `gComp`, `poda` (toco de galho grande), `seco` (tubos `seco`, `tom` 1,22, sem folhas).
4. Raízes do tronco (`nsRaizes`): `raiz(S,d0,D,r0,depth)` = cúbica de S até a lama (y −0,18 a −0,35), com `rCurv` (barriga), `rTrop` (vira para baixo cedo), onda lateral, engrossa no fim. Filhas: candelabro (descem para os lados) ou arco novo (sobem do alto do arco), e pés curtos perto da lama. Saem mais do lado para onde o tronco pende. `mare` controla a altura da zona de saída e a faixa escura da casca.
5. Raízes dos galhos (`nsAereas`): `aComp` decide se chega na lama (abre pés) ou fica pendurada; `aPend` = cortinas finas.
6. Emaranhado (`nsEmar`): grade de 0,9 m; onde não há raiz abaixo de 1,3 m num raio `1,7/(0,35+emar)`, um arco novo sai da raiz mais perto (até 2,6 m) e atravessa.
7. Propágulos e plântulas (`nsProp`): propágulos pendurados nas pontas (malha em torno, cálice marrom, 16 a 36 cm), plântulas em anel (caule tubo `plantula` esverdeado + folhinhas soltas), 30% só o propágulo espetado.

## Mundo

- Terreno: ondas rasas + dois canais (`CANAIS`), a árvore principal fora deles. Vizinhos não nascem onde `terra < −0,55`.
- Água: plano no nível `U.nivel` com shader que calcula a fundura por `terra()`, cor e transparência pela fundura, ondinhas animadas e reflexo do céu por Fresnel. Maré 0 a 1 → `nivelDe(m)`; a preamar chega na faixa escura da casca (`G.mareAlta`).
- Casca: barro perto da lama, faixa escura até a maré cheia, molhada logo acima do nível atual.
- Chão: lama molhada e brilhante perto da água; clareira mais clara.
- Bichos: chama-marés andando de lado e entrando na toca (fogem de você e da água), aratus subindo raízes e tronco, pássaros que só descem na lama seca, folhas que boiam, propágulos que caem e se espetam na lama ou boiam.
- Som: marulho (mais forte na maré cheia), estalos miúdos da lama na baixa-mar, plof na lama e plip na água.
- Vista de fora: de lado para a inclinação (`G.frente`), 12° acima, 90% da tela; vizinhos encostados na árvore somem nessa vista.

## Números de referência (semente 2026, desktop)

- ~66 mil triângulos na versão leve, 4 blocos, gerado em ~90 ms; ~145 raízes, raio das raízes ~5 m.
