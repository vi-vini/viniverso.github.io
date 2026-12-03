# Frentes verificadas no Viniverso

Estas frentes foram identificadas no código e no histórico do [repositório](https://github.com/vi-vini/viniverso.github.io). Consulte [os cinco vídeos e seus recursos](../../viniverso-estudar-experimentos/references/videos.md). Os ciclos a seguir ligam cada vídeo a um ponto do jogo. As frentes anteriores continuam disponíveis mais abaixo.

## Rodada executada no mapa completo

A branch [`experimento/integracao-threejs`](https://github.com/vi-vini/viniverso.github.io/tree/experimento/integracao-threejs) reúne os quatro efeitos jogáveis. Use `/metaverso3d/?estado=jogo&lab=1`. O laboratório começa junto da área de teste, com a Clara Camarão, capim e poça. Use `?estado=jogo&lab=base` na mesma rota para começar no mesmo ponto sem ativar os experimentos.

| Estudo | Branch e opção | Verificação da rodada |
| --- | --- | --- |
| Inspeção de escultura | [`escultura-partes`](https://github.com/vi-vini/viniverso.github.io/tree/experimento/escultura-partes) · `escultura=pecas` | A Clara Camarão separa as dez peças e retorna à posição de origem. A interface fecha ao sair do alcance. |
| Pintura por decals | [`decalques-escultura`](https://github.com/vi-vini/viniverso.github.io/tree/experimento/decalques-escultura) · `escultura=pintar` | Mouse e toque geram marcas. As marcas acompanham as peças na integração. O botão de limpar descarta as geometrias, com limite de 48 marcas no desktop e 24 no toque. |
| Água reativa | [`agua-interativa`](https://github.com/vi-vini/viniverso.github.io/tree/experimento/agua-interativa) · `agua=ondas` | O GLB do mapa não contém o material de água esperado na primeira rodada. Uma poça experimental no terreno real recebeu as ondulações. Compare com `agua=base` para ver a mesma poça sem o efeito de passos. |
| Vegetação reativa | [`vegetacao-reativa`](https://github.com/vi-vini/viniverso.github.io/tree/experimento/vegetacao-reativa) · `capim=pisadas` | A área usa uma malha instanciada, com 360 lâminas no desktop e 180 no perfil de toque. Compare `capim=vento` para isolar a resposta aos pés. |
| Revelação de cena | [`mascara-tsl`](https://github.com/vi-vini/viniverso.github.io/tree/experimento/mascara-tsl) · `/quatro-momentos/mascara-tsl.html` | Arraste, toque ou use as setas no canvas. Alterne a caixa de seleção para comparar a composição. O caminho padrão usa WebGL2. `?gpu=webgpu` tenta usar um adaptador WebGPU adequado e preserva a alternativa WebGL2. |

A sequência de integração foi executada em Chromium com WebGL2 por software e com os assets do Metaverso V. A troca de personagem foi exercitada no desktop, e a pintura e a água foram exercitadas também com viewport de celular e entrada por toque. A solicitação de uma textura antiga do FBX das borboletas (`TEXTURAS-META.png`) retorna 404 também na versão de referência. As medições de desempenho em aparelho físico e a confirmação com WebGPU em GPU real ainda estão pendentes.

A máscara usa Three.js r187 em uma rota própria. Os efeitos do Metaverso V usam o renderer WebGL2 existente com Three.js r170. Cada recurso pode ser isolado pelos parâmetros acima. Na versão integrada, `agua=0`, `capim=0` ou `escultura=0` desativam individualmente os recursos quando usados junto de `lab=1`.

## Ciclos dos cinco vídeos

Cada ciclo começa com uma comparação reproduzível e termina com um único comportamento isolado para avaliar no jogo. Abra a branch experimental a partir da base indicada quando começar a implementar.

| Estudo | Base e destino | Rodadas de aperfeiçoamento | Como comparar |
| --- | --- | --- | --- |
| **Inspeção de escultura por peças** | `main` → `experimento/escultura-partes`. Use `fury-pecas` como referência de peças e examine a escultura escolhida no Metaverso V. | Escolha uma escultura com peças nomeadas → destaque e afaste as peças ao interagir → ajuste distância e tempo de retorno. Partículas opcionais só depois de validar a leitura das peças. | A mesma escultura recompõe a pose depois de interações repetidas. A câmera, o toque e a colisão continuam previsíveis. |
| **Revelação de uma camada de cena com TSL** | `experimento/cena1-nanite` → `experimento/mascara-tsl`. O protótipo de referência já usa Three.js r187 e WebGPU. | Renderize duas camadas sem máscara → misture pela máscara de um objeto interativo → meça os passes e teste uma revelação simplificada no WebGL2 do destino. | A área revelada acompanha o objeto e se fecha ao sair. Registre custo dos passes e teste o caminho sem WebGPU. |
| **Pintura por decals** | `main` → `experimento/decalques-escultura`. Compare com a pintura em textura da branch `leviathan-vc` antes de escolher como salvar traços. | Faça um carimbo em uma malha estática com `Raycaster` e `DecalGeometry` → arraste para pintar com espaçamento entre traços → acrescente limpar e limite de decals. | Registre acerto do traço, latência, draw calls e descarte ao limpar. Teste cliques, toque, bordas da malha e gestos de câmera. |
| **Água reativa** | `main` → `experimento/agua-interativa`. A água existente foi introduzida no ciclo `loop-rodada2`. | Detecte o contato dos pés com a superfície → adicione anéis temporários atrás de `?agua=ondas` → compare distância, duração e custo antes de experimentar cáusticas ou simulação por textura. | O primeiro contato e novos passos geram anéis apenas na superfície atingida. Verifique repouso, saída, reentrada, p95 e contagem de chamadas de desenho. |
| **Vegetação com vento e pisoteio** | `main` → `experimento/vegetacao-reativa`. Aproveite a experiência de instanciamento de `loop-vat-enxame` e `loop-rodada3`. | Espalhe lâminas em uma área delimitada do terreno → mova as pontas no shader → use a posição do jogador para dobrar as lâminas próximas e ajuste a densidade por perfil. | Repita o trajeto e confira distância, recuperação, ausência de lâminas em caminhos e draw calls da camada. Compare densidades com o mesmo seed. |

Para a primeira composição, percorra um trecho curto com vegetação, água e uma escultura. O mesmo movimento já usado pelo jogo aciona a água e a vegetação. O toque ou clique deliberado seleciona a escultura. Teste a máscara TSL em separado até medir custo e compatibilidade.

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
