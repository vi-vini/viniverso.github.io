# Rodadas do Metaverso V

## 4 de dezembro de 2026 · Um passe para a poça

Em `34ca13d`, o Three.js desenhava a poça transparente em dois passes, um por face. A revisão desenha os dois lados em um passe porque a superfície é plana. A onda continua aparecendo ao pisar na água.

| Perfil com onda, capim e saia pintada | Chamadas da poça, referência → revisão | Chamadas da cena, referência → revisão | Triângulos enviados, referência → revisão |
| --- | ---: | ---: | ---: |
| Desktop, 940 × 620, 360 lâminas | 2 → 1 | 49 → 48 | 609.600 → 609.552 |
| Toque simulado, 667 × 375, 180 lâminas | 2 → 1 | 55 → 54 | 534.592 → 534.544 |

O teste usou `/metaverso3d/?estado=jogo&lab=1`, Three.js r170 e Chromium com WebGL2 por software via ANGLE/SwiftShader. A câmera ficou fixa em x=-157,6, y=-47,06 e z=184. A cena tinha um carimbo na saia e uma onda gerada pelo contato do personagem com a poça. A comparação RGB resultou em zero diferenças entre os passes nos dois perfis. A própria onda alterou 3.369 pixels no desktop e 1.252 no toque simulado quando comparada com a água parada.

Em 12 pares intercalados, a mediana do envio do quadro em JavaScript foi de 2,0 para 1,6 ms no desktop e de 1,7 para 1,6 ms no toque simulado. O tempo total com leitura de um pixel oscilou. As medianas de referência e revisão foram 641,8 e 665,7 ms no desktop e 385,8 e 381,9 ms no perfil de toque. A redução confirmada é de uma chamada e 48 triângulos por quadro com a poça visível.

A bancada passou pelos 21 modos em desktop, retrato e paisagem. O percurso normal iniciou **Salto leve** com **E**. Os testes cobriram clique e toque diretos, bloqueio por distância e parede, arrasto da câmera e retorno da pintura anterior da Clara Camarão após a rodada temporária.

O próximo teste é medir o quadro completo com água, capim e pintura em aparelho físico. A comparação dos carimbos e da aparência das variantes de pintura está na rodada de `4632662`. O PR do Claude para entrada do personagem sem rede trata da build Unity em `/metaverso/`. [PR da entrada no iPhone](https://github.com/vi-vini/viniverso.github.io/pull/18)

## 3 de dezembro de 2026 · Painel de mecânicas no celular deitado

Em `388d59b`, o painel de mecânicas cobria o centro de **Ecos ocultos** em telas horizontais estreitas. Em 667 × 375, o painel ia de x=20 a x=360 e o botão **Encerrar** recebia o toque no centro da lente, em x=333,5 e y=187,5. A revisão compacta o painel à esquerda em telas de toque com até 500 px de altura na horizontal, respeitando a margem de segurança da tela.

| Viewport em pixels CSS | Elemento no centro da lente, referência → revisão | Painel sobre o aro, referência → revisão |
| --- | --- | --- |
| 390 × 844 | Cenário → cenário | Livre → livre |
| 667 × 375 | Botão Encerrar → cenário | Sobreposto → livre |
| 568 × 320 | Botão Encerrar → cenário | Sobreposto → livre |
| 844 × 390 | Cenário → cenário | Sobreposto → livre |

O teste carregou `/metaverso3d/?estado=jogo&lab=1` pelo servidor da prévia com os cinco objetos. A Pedra de movimento iniciou e encerrou **Salto leve** com toque simulado e teclado. Com `&efeito=ecos-ocultos`, a sessão ficou ativa durante a troca entre os quatro tamanhos de tela. O arrasto no centro atingiu o canvas, e **Encerrar** removeu a lente após a rotação. O Chromium usou Three.js r170 e WebGL2 por software via ANGLE/SwiftShader. A prévia serviu os modelos e as bibliotecas Three.js e three-mesh-bvh do próprio endereço.

A bancada detectou o bloqueio na referência e passou pelos 21 modos no desktop, no retrato e na paisagem com toque simulado. O percurso da entrada normal chegou à Pedra de movimento. Os testes também verificaram o clique nos objetos, o bloqueio por parede e distância, o arrasto da câmera e a restauração das marcas da Clara ao sair da pintura temporária. A comparação de carimbos, chamadas e aparência das variantes de pintura está na rodada de `4632662`.

O próximo teste é girar um iPhone com **Ecos ocultos** em andamento, mirar e recolher um cristal e depois encerrar o modo. O PR do Claude com dados menores para a prévia do Unity trabalha em `/metaverso/novo.html`. [PR do carregamento no celular](https://github.com/vi-vini/viniverso.github.io/pull/17)

## 3 de dezembro de 2026 · Mira de Ecos ocultos no toque

Em `4632662`, o arrasto no lado direito deslocava o aro até o dedo enquanto a máscara que revela os cristais seguia no centro da tela. A revisão usa o centro da máscara para posicionar o aro. No toque, a câmera passa pelos cristais com o aro centrado. No desktop, a máscara e o aro seguem juntos o cursor.

| Perfil e entrada | Distância entre o aro e a máscara, referência → revisão | Pixels revelados fora do aro, referência → revisão |
| --- | ---: | ---: |
| Toque simulado, 390 × 844, arrasto até `(334, 257)` | 215,7 → 0 px | 3.211 → 0 |
| Mouse, 940 × 620, cursor em `(560, 268)` | 0 → 0 px | 0 → 0 |

O teste usou `/metaverso3d/?estado=jogo&lab=1`, os mesmos assets e Three.js r170 em Chromium com WebGL2 por software via ANGLE/SwiftShader. O toque direto no Prisma iniciou a rodada. O arrasto girou a câmera em cerca de 50° e o aro corrigido ficou em `(195, 422)`. Para medir os pixels, a câmera foi apontada para o primeiro cristal e dois quadros foram lidos com as malhas dos cristais ocultas e visíveis. A revisão revelou 3.640 pixels no perfil de toque, todos dentro do aro. Nos dois perfis, a camada adicionou duas chamadas de desenho. Ao encerrar a rodada, o aro e os cristais saíram da cena. A exploração prosseguiu com o teclado e o analógico.

A bancada reproduziu o desvio na referência e passou pelos 21 modos com mouse e toque na revisão. O percurso da entrada normal chegou à Pedra de movimento e iniciou **Salto leve** com **E**. A pintura temporária da Clara Camarão restaurou a marca anterior nos dois perfis. A comparação das variantes de pintura está na rodada anterior. A revisão do Claude para memória e áudio da abertura Unity foi integrada em `/metaverso/novo.html`. [PR da abertura no celular](https://github.com/vi-vini/viniverso.github.io/pull/16)

Os testes de acesso recusaram o clique à distância, atrás de uma parede e durante o arrasto de câmera. A rota com `temporarios=0` abriu com os modos desativados. Na mesma câmera do laboratório, a cena com capim e água registrou 50 chamadas de desenho em ambas as revisões.

O próximo teste é mirar e recolher cristais durante a troca de orientação em um aparelho físico, incluindo Safari. Os gestos de toque acima foram simulados.

## 3 de dezembro de 2026 · Custo de desenhar a pintura da Clara Camarão

Em `4283bef`, o shader percorria os carimbos em todos os pixels da peça. A revisão calcula uma caixa com as posições e raios gravados na textura de cada peça. Pixels fora da caixa seguem direto para o material da escultura. A caixa acompanha a fila ao substituir carimbos e é recomposta ao restaurar a pintura depois da sessão temporária.

| Estado da saia | Desktop referência → revisão, p50 / p95 | Toque simulado referência → revisão, p50 / p95 |
| --- | ---: | ---: |
| Limpa | 61,1 / 70,6 → 60,3 / 72,7 ms | 62,9 / 69,0 → 58,4 / 72,4 ms |
| Um carimbo | 37,8 / 70,9 → 60,9 / 68,6 ms | 30,2 / 61,2 → 60,1 / 68,8 ms |
| Marcas agrupadas no limite | 247,7 / 315,9 → 172,1 / 184,8 ms | 113,5 / 155,7 → 108,1 / 142,0 ms |
| Marcas dispersas no limite | 222,8 / 261,0 → 202,0 / 246,3 ms | 114,9 / 158,8 → 110,2 / 181,9 ms |

O ganho repetiu-se com marcas agrupadas no limite. Em uma rodada anterior do mesmo teste, a mediana foi de 264,7 para 174,3 ms no desktop e de 112,8 para 92,4 ms no toque simulado. A leitura de um quadro com poucos carimbos variou entre amostras, e os resultados com marcas dispersas variaram entre repetições. O teste adicional de distância ao quadrado apresentou resultados próximos, e a revisão usa o descarte pela caixa.

As medições usam a saia de 188.567 triângulos em uma câmera ortográfica fixa, com buffer de 192 × 192, Three.js r170 e Chromium 156 por software via ANGLE/SwiftShader. O jogo abriu em `?estado=jogo&lab=1&escultura=pintar`. Os viewports foram 940 × 620 e 390 × 844, com 256 e 96 carimbos por peça. Cada linha usa 15 quadros após 3 de aquecimento e inclui a leitura sincronizada de um pixel. Os impactos vieram de uma grade fixa de raios. Cada estado do shader usou uma chamada de desenho. A comparação dos pixels RGB entre o shader de `4283bef` e a revisão apresentou zero diferenças com a peça limpa, um carimbo, 16 carimbos e os dois arranjos no limite.

| Variante | Primeiro carimbo em JS, desktop / toque | p95 dos 16 carimbos em JS, desktop / toque | Chamadas com 0 / 1 / 16 marcas | Pixels do primeiro carimbo |
| --- | ---: | ---: | ---: | ---: |
| Recorte geométrico com BVH (`285c1d8c`) | 106,7 / 171,3 ms | 100,6 / 74,5 ms | 1 / 2 / 17 | 737 |
| Shader da integração otimizada (`afa8ea8b`) | 0,4 / 0,3 ms | 0,2 / 0,2 ms | 1 / 1 / 1 | 625 |
| Shader de referência (`4283bef`) | 0,1 / 0,2 ms | 0,1 / 0,1 ms | 1 / 1 / 1 | 625 |
| Shader com caixa da pintura | 0,3 / 0,3 ms | 0,1 / 0,2 ms | 1 / 1 / 1 | 625 |

Do impacto conhecido à leitura do primeiro quadro, a medição individual deu 257,9, 183,5, 65,3 e 57,2 ms no desktop, na ordem da tabela. No perfil de toque, deu 286,2, 119,2, 56,5 e 79,4 ms. Esses tempos incluem a espera pela renderização e variam com a carga do Chromium. A troca de um carimbo após lotar a fila passou de 0,33 para 2,67 µs por marca no desktop, medida em lotes de 600 trocas com os impactos já conhecidos. O recorte geométrico projeta um decalque com cobertura diferente. As comparações visuais e as medidas de resposta foram feitas por software.

Um toque simulado carimbou e permitiu limpar em todas as variantes. O tempo pontual dentro do evento de entrada foi 204 ms no recorte geométrico e 0,7, 3,6 e 1,1 ms nos três shaders da tabela. A medição do evento inclui o raycast. No fluxo de **Pintura efêmera**, mouse e toque restauraram a marca anterior e sua caixa após pintar na rodada. O painel fechou ao sair do alcance da escultura. A bancada também verificou a ordem da fila após ultrapassar o limite.

O laboratório com capim e água registrou 50 chamadas de desenho em ambas as revisões, na mesma posição inicial e com a Clara limpa. A bancada passou pelos 21 modos. Os testes de acesso confirmaram clique e toque diretos, bloqueio por parede e distância e distinção entre clique e arrasto de câmera.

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

Na mesma rota, a bancada de renderização mede a saia com a câmera fixa. Rode a medição depois que a cena carregar.

```js
const { medirQuadrosPintura } = await import("../tests/pintura-shader-metaverso.mjs");
const medicao = medirQuadrosPintura();
console.table(medicao.quadros);
console.log(medicao.renderizador, medicao.primeiroCpuMs, medicao.primeiroQuadroMs);
```

## Próxima rodada

Repita a medição no Safari e no Chromium em aparelhos físicos. Use a área com capim e água para medir o quadro completo e a resposta do pincel do toque até a marca visível. Registre os casos com carimbos agrupados e dispersos.
