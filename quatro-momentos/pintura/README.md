# Quatro Momentos da Vida de Felipe Camarão · 1.2 — Colheita do caju

Estudo independente da rota 1 da cena A (índice iniciado em zero) a partir de e5dcc7a.
Na raiz do repositório, execute `python3 -m http.server 8000` e abra
http://localhost:8000/quatro-momentos/pintura/ em navegador WebGL2 com acesso ao jsDelivr.

- **Natural**, **Comparar** e **Pintura** reutilizam a mesma câmera, malha, oclusão e luz. Arraste a divisão para comparar.
- **Grupo** e **Caju** são enquadramentos de estudo. Percurso percorre as posições do jogo com o olhar dirigido para o grupo. Arraste para orbitar, use a roda ou a pinça para ampliar.
- **Ajustar pinceladas** controla escala, pigmento e relevo. **Repor** volta à composição inicial.

O recorte lê cenas.json, os grupos HD associados à rota (1, 8 e 17), AO e a copa do próprio jogo. colheita.js adapta o cajueiro e o fruto procedurais com semente fixa e copa reduzida. A projeção triplanar recupera a escala da geometria quantizada e usa o atlas de cores por vértice. A pintura atua nas malhas HD, madeira e fruto. A folhagem instanciada mantém a textura recortada.

A base Natural é uma referência PBR no mesmo recorte. Terreno plano, luz e fundo de estúdio substituem a paisagem completa. Áudio, gestos de jogo, transições e streaming permanecem no original. O recorte carrega os grupos em alta na abertura e desenha sob demanda. Comparar exige duas passagens.

## Créditos

Material, campos de pigmento e pinceladas de [Paint / Lab](https://github.com/SeloSlav/threejs-stylized-paint-shader/tree/8b7b006d65e73be9093dce393e792c53807094bb), Martin Erlic, MIT. Módulos em vendor/ convertidos com stripTypeScriptTypes do Node 24. Licença e atribuições preservadas. Three.js 0.185.1 isolado via import map. O jogo principal mantém sua versão.
