# Frentes verificadas no Viniverso

Estas frentes foram identificadas no código e no histórico do [repositório](https://github.com/vi-vini/viniverso.github.io). As rodadas abaixo são propostas de implementação. O catálogo de vídeos fica na skill de estudo e não há associação confirmada com estas frentes.

## Enxame VAT que reage à aproximação

- **Onde começar:** `metaverso3d/fx/vat.js` e `metaverso3d/fx/enxame.js` na base atual do Metaverso V. `loop-vat-enxame` registra a implantação de OpenVAT e `loop-rodada3` registra a distribuição de borboletas nos pontos da cena. Ambos já entraram na `main`. [Código do enxame](https://github.com/vi-vini/viniverso.github.io/blob/main/metaverso3d/fx/enxame.js)
- **Rodadas:** meça o enxame atual → teste afastamento local ao aproximar o personagem → ajuste alcance e retorno suave em desktop e celular.
- **Comparação:** mesma rota e densidade em cada perfil, chamadas de desenho da camada e p95 do quadro. Confira se a resposta se mantém ao sair e voltar e se as instâncias fora do alcance conservam o movimento de referência.

## Campo de força com retorno visual

- **Onde começar:** `metaverso3d/fx/a3-campo.js` e o ponto de atualização no jogo. `loop-rodada2` é o histórico de entrada dos shaders de água e campo de força, já incorporados à `main`. [Shader do campo](https://github.com/vi-vini/viniverso.github.io/blob/main/metaverso3d/fx/a3-campo.js)
- **Rodadas:** capture o efeito em repouso → module o brilho com um pulso ao chegar ao limite do campo → ajuste duração, repetição e leitura no toque.
- **Comparação:** o pulso sinaliza a aproximação na zona definida, recupera o estado de repouso e preserva a regra de colisão. Registre p95 e a aparência em cena, especialmente em telas pequenas.

## Cenário escaneado com pontos interativos

- **Onde começar:** `experimento/gaussian-splatting-escultura`, em `gaussian-splatting/`. Confira `camada-splats.js`, `sala.js`, `estacoes.js` e o import map. A rota da galeria usa Spark 2.4.0 e Three.js r180. O Metaverso V em `main` usa r170. [Plano do experimento](https://github.com/vi-vini/viniverso.github.io/blob/experimento/gaussian-splatting-escultura/gaussian-splatting/APERFEICOAMENTO.md)
- **Rodadas:** meça a abertura pelo GLB → carregue um scan opcional em uma estação existente → compare carregamento, encaixe e navegação quando o scan falha ou é fechado.
- **Comparação:** conserve escala e posição entre scan e GLB e mantenha a interação apoiada na geometria leve. Registre tempo até a cena utilizável, bytes e custo de renderização. Confirme a atribuição de cada scan antes de reutilizá-lo.

## Meshlets e seleção de detalhe na Cena 1

- **Onde começar:** `experimento/cena1-nanite`, em `quatro-momentos/nanite.html`, como referência WebGPU com Three.js r187. `lab-gpt` tem a rota `lab/`, a fila de clusters e a bancada da edição WebGL2 em r170. Leia o `AGENTS.md` daquela branch antes de usar o laboratório. [Protótipo WebGPU](https://github.com/vi-vini/viniverso.github.io/blob/experimento/cena1-nanite/quatro-momentos/nanite.html) · [Fila da bancada](https://github.com/vi-vini/viniverso.github.io/blob/lab-gpt/lab/TAREFAS.md)
- **Rodadas:** meça uma sonda da Cena 1 com a qualidade existente → teste um núcleo, como o cajueiro → ajuste o critério de erro em pixels e verifique a transição de detalhe.
- **Comparação:** mesmo percurso e câmera, imagem, triângulos, tempo de quadro, carregamento e memória. Confira o caminho WebGL2. Em uma revisão com a bancada, use seus perfis e orçamento: `node bench/run.mjs --perfil celular --rapido && node bench/compara.mjs` para a iteração, além das medições exigidas pela branch para encerrar a rodada.

## Interação opcional por movimento do celular

- **Onde começar:** `experimento/gaussian-splatting-escultura`, no controle de orientação em `gaussian-splatting/orientacao-sala.js`. Use os controles existentes de toque da galeria como referência. [Controle de orientação](https://github.com/vi-vini/viniverso.github.io/blob/experimento/gaussian-splatting-escultura/gaussian-splatting/orientacao-sala.js)
- **Rodadas:** registre a navegação por toque → teste a orientação opcional para mirar uma estação → ajuste sensibilidade, recentralização e transição entre toque e sensor.
- **Comparação:** a estação continua alcançável por toque, o sensor só é usado após a ação do jogador e os listeners são removidos ao desligar ou sair. Teste permissão concedida e negada, rotação de tela e retomada da aba. Confirme o sensor em aparelho real quando disponível.
