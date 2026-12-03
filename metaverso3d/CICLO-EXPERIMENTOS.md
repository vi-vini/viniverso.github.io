# Rodadas do Metaverso V

## 3 de dezembro de 2026 · Mecânicas acessadas por objetos no mapa

A referência desta rodada foi `5ebd14ba`, com vinte modos iniciados pelo painel do laboratório. Em `/metaverso3d/`, o Farol de luz, a Pedra de movimento, o Arco de formas, o Prisma de lentes e a Clara Camarão passaram a iniciar suas próprias rodadas ao se aproximar e interagir por clique, toque ou **E**. O painel fica associado ao objeto, com os modos daquela família, e volta a fechar após encerrar a rodada e sair do alcance. A seleção usa um raio curto de colisão e distingue o toque do arrasto de câmera. A rota de bancada com `lab=1&temporarios=1` mantém o painel aberto.

No fluxo normal, o personagem caminhou do ponto inicial até a Pedra de movimento e abriu **Salto leve** com **E**. O teste de seleção 3D abriu cada um dos cinco pontos e conferiu os 21 modos. O clique direto no Farol, o toque direto no Prisma e o botão **Interagir** foram verificados. Um arrasto de câmera de 22 px, um obstáculo no caminho do raio e um clique à distância foram recusados. O teste de restauração conferiu a pintura guardada da Clara. Ao simular falha no GLB da escultura, os outros quatro objetos e seus 19 modos continuaram disponíveis.

| Cenário medido | Referência | Revisão |
| --- | ---: | ---: |
| Laboratório parado no ponto inicial, com capim, água e Clara | 40 chamadas de desenho | 50 |
| Câmera fixa no primeiro alvo de Ecos ocultos, camada desligada e ligada | 77 chamadas de desenho | 79 |

A primeira linha compara as duas revisões em `/metaverso3d/?estado=jogo&lab=1&temporarios=1`, com Ojidu em `(-159,5; -50,93; 185,5)`, Three.js r170, viewport de 940 × 620 e WebGL2 por software via ANGLE/SwiftShader. Os quatro aros dos objetos usam uma chamada instanciada. A segunda linha isola **Ecos ocultos** na mesma revisão. Ao ligar a camada, 8.736 pixels mudaram dentro da lente e nenhum fora dela. Um cristal recolhido dentro da lente somou um ponto. Os 21 grupos passaram pelo teste de ativação e limpeza. [Catálogo e bancada](MECANICAS-TEMPORARIAS.md)

Os testes de toque usaram Chromium com 390 × 844 e entrada simulada. O próximo ponto de teste é medir a resposta do toque e o custo combinado dos objetos, capim e água em aparelho físico, além do tempo de quadro e do primeiro carimbo da Clara. A prévia da abertura do Claude usa a rota `/metaverso/novo.html` com a build do Unity e segue em sua própria revisão. [PR da abertura](https://github.com/vi-vini/viniverso.github.io/pull/15)

## 3 de dezembro de 2026 · Mecânicas temporárias dos dois catálogos

A partir de `e1ebd888`, o laboratório passou a reunir vinte modos organizados por luz, física, espaço, lentes e Clara Camarão. Cada modo tem duração, controle de ativação e encerramento. À expiração, o grupo da cena é removido e os recursos próprios são liberados. Os controles temporários da Clara restauram a separação ou pintura que existiam antes.

A rota é `/metaverso3d/?estado=jogo&lab=1&temporarios=1`. A documentação liga os 23 projetos e os 18 tópicos dos vídeos aos modos jogáveis e às investigações técnicas que ainda podem render novas rodadas. [Catálogo de mecânicas e teste no navegador](MECANICAS-TEMPORARIAS.md)

No mapa completo em Chromium com WebGL2 por software, os vinte modos passaram pela ativação e encerramento no desktop e na bancada com perfil móvel. O fluxo de desktop também verificou a tecla E, Escape, a expiração, a troca de personagem e a restauração de pintura. Uma sessão móvel separada confirmou o botão por toque e o painel em 390 px. A rota padrão foi aberta para conferir que o painel aparece apenas com o parâmetro do laboratório.

As próximas rodadas devem medir o custo de quadro de cada família e aprofundar os estudos de máscaras, transições e física nos pontos em que o catálogo indica uma técnica ainda em aberto. O teste de desempenho em aparelho físico permanece pendente.

## 3 de dezembro de 2026 · Primeiro carimbo na Clara Camarão

A pintura por shader veio de [`experimento/integracao-otimizada`](https://github.com/vi-vini/viniverso.github.io/tree/experimento/integracao-otimizada) no commit `afa8ea8b`. A referência de recorte geométrico com BVH foi [`experimento/desempenho-threejs`](https://github.com/vi-vini/viniverso.github.io/tree/experimento/desempenho-threejs) no commit `285c1d8c`. A branch do ciclo preserva as versões de capim e da borda da poça da integração otimizada.

O material de pintura fica instalado quando a estação é preparada. Ao atingir o limite de uma peça, a fila descarta o carimbo mais antigo e o shader continua aplicando as marcas na ordem original. A contagem representa apenas as marcas presentes. Os limites continuam em 96 por peça no toque e 256 no desktop.

| Variante | Primeiro carimbo na saia | p95 após a primeira rodada |
| --- | ---: | ---: |
| Recorte geométrico com BVH | 419,9 ms | 99,5 ms |
| Shader na integração otimizada | 0,3 ms | Abaixo da resolução do relógio |
| Shader com fila em ordem e material preparado | 0,2 ms | Abaixo da resolução do relógio |

Medição do processamento de `pintar` em JavaScript no Chromium, com os assets reais, três rodadas de 16 pontos na saia e 32 amostras após o aquecimento. O intervalo medido começa com o ponto de contato disponível e termina antes de desenhar o quadro. Os tempos baixos do shader não incluem raycast, execução do shader ou latência até a imagem aparecer. As variantes usam uma projeção geométrica e uma aplicação de cor por distância, respectivamente, com aparências distintas.

No teste visual em WebGL2 por software, um carimbo alterou 625 pixels de uma captura da saia de 192 × 192. Limpar recuperou todos os pixels de referência. A peça permaneceu com uma chamada de desenho nesses três estados. A entrada por mouse e toque simulado foi verificada no laboratório. A fila de capacidade reduzida conservou os três últimos carimbos em ordem.

## Repetir a verificação da fila

Abra `/metaverso3d/?estado=jogo&escultura=pintar`. Depois que a Clara Camarão carregar, rode no console do navegador:

```js
const { testarPinturaShader } = await import("../tests/pintura-shader-metaverso.mjs");
console.table([testarPinturaShader(window.jogo)]);
```

## Próxima rodada

Meça o custo de desenhar a Clara com uma peça limpa, após um carimbo e perto do limite de marcas, com a câmera na mesma posição. Compare também o tempo até a primeira marca visível. Mantenha separadas as medições de Chromium por software e de aparelhos físicos. A banda de tempo de quadro com 96 e 256 marcas e o teste de Safari em aparelho continuam pendentes.
