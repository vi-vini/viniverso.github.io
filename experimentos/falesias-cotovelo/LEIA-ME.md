# Praia de Cotovelo (experimento)

Ambiente 3D inspirado em Cotovelo, Parnamirim/RN: falésia em curva, faixa de pedras escuras, areia molhada, mar, mata e coqueiros. Feito por código, sem foto nos arquivos. Fora do menu. **Celular em pé primeiro.**

Arrastar olha em volta (360°). Segurar "Andar" caminha pela areia. "Ver do alto" sobe. `?expo` anda sozinha, `?medir` mostra números, `#alto` abre do alto.

## Arquivos
- `costa.js`: a linha da costa e a forma. Tudo se mede por **s** (metros ao longo da falésia) e **d** (metros do pé da falésia ao mar). `lugar(s, d)` devolve o ponto no mundo: é o que se usa para pôr personagem, câmera em spline ou objeto nesta praia.
- `textura.js`: a pele da falésia (cor e relevo fino) e o céu, calculados uma vez na placa ao abrir.
- `plantas.js`: moitas, capim e coqueiros.
- `pedras.js`: seis pedras geradas com o GeoloJS (MIT).
- `principal.js`: monta a cena, a câmera e os botões.

## Por que mudou
A primeira versão era uma parede só, vista de perto, com relevo forte por displacement. O Vinícius recusou: perto demais, estranha e talvez pesada. Agora a malha é simples, e sulcos e escorridos estão na cor e na normal, como nas fotos.

## Laço de aperfeiçoamento
Cada rodada põe a câmera na posição aproximada de quatro das cinco fotos de referência (frontal da areia, drone, rasante e com mar) e compara lado a lado. A quinta (barraca de palha no alto) ainda não foi usada.
1. Ambiente montado. Furos artificiais, sulcos retos, laranja demais, mata de cerca-viva.
2. Sulcos quebrados, mata irregular, mais pedra. Parede parecia casca de árvore.
3. Sulcos estreitos, sol de lado, cores mais claras, abertura mostrando a curva da praia.
4. Volume grande na parede; frestas menos pretas.
5. Textura sem esticar nas quinas, crista sem picos, parede mais clara.

Cor média da parede, foto do drone contra a nossa: alto #d3b084 / #b6875b; baixo #d7b699 / #c6a081. Ainda mais escura que a foto.

## Peso
390×844, pixel 1, GPU por software, mesma máquina: versão antiga 556 ms por quadro; nova 310 (areia) e 274 (alto). Serve só para comparar as duas. ~205 mil triângulos, 24 chamadas. Pasta de ~53 KB, mais o three pelo CDN. **Celular e RTX: não medido.**

## Falta
Pedras mais porosas; barro da parede mais fino de perto; marcas na areia; ondas com volume; barraca de palha; som.
