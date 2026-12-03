# Mecânicas temporárias do Metaverso V

Em `/metaverso3d/`, siga em frente da entrada do jogo até os objetos luminosos perto da Clara Camarão. Aproxime-se e clique no objeto ou pressione **E** quando aparecer o nome dele. No celular, toque no próprio objeto ou no botão **Interagir**. O primeiro modo começa na hora e o painel do objeto permite escolher seus outros modos.

| Objeto no cenário | Modo inicial | Modos disponíveis |
| --- | --- | --- |
| Farol de luz | Vaga-lumes de trilha | 5 de luz e partículas |
| Pedra de movimento | Salto leve | 5 de movimento e física |
| Arco de formas | Túnel de trama | 4 de espaço e formas |
| Prisma de lentes | Ecos ocultos | 5 de lentes e composição |
| Clara Camarão | Escultura em suspensão | Escultura em suspensão e Pintura efêmera |

Cada rodada dura de 8 a 24 segundos e aceita uma mecânica por vez. **Encerrar**, **E** e **Esc** interrompem a rodada. Trocar de personagem ou de modo também a encerra. Contadores indicam ações como recolher luzes, cruzar um portal ou sortear o valor do dado. A Clara Camarão recupera a pintura e a posição anteriores ao fim da sessão.

Nos **Ecos ocultos**, o cursor direciona a lente no desktop. No celular, gire a câmera para mirar com a lente no centro da tela. Aproxime-se dos cristais enquanto estiverem visíveis para recolhê-los.

Os modos abaixo são adaptações originais para o jogo. Os projetos fornecem referências de comportamento e renderização. Materiais, transições e simulações aqui usam a versão WebGL2 existente do Metaverso V.

`/metaverso3d/?estado=jogo&lab=1` começa perto dos objetos. Para abrir o painel de teste com a lista completa, acrescente `&painel=1` ou use a rota anterior com `&temporarios=1`. `&efeito=salto-leve` seleciona o modo na abertura. `temporarios=0` desativa os pontos de acesso e as mecânicas temporárias.

Abra o laboratório e rode no console para conferir se cada modo tem um ponto de acesso e se a cena recupera seu estado ao encerrar a rodada.

```js
const { testarMecanicasTemporarias } = await import("../tests/mecanicas-temporarias.mjs");
console.table(await testarMecanicasTemporarias());
```

## Os 23 projetos

| Estudo | Aplicação no laboratório | Fonte |
| --- | --- | --- |
| 1. Animated Line Art | **Trama de luz.** Os passos desenham uma linha persistente durante a rodada. | [Projeto](https://github.com/bobbyroe/Animated-Line-Art) |
| 2. Refracting Noise | **Lente de vidro.** O jogador move uma forma que refrata a cena no perfil desktop. No toque, a lente usa transparência. | [Projeto](https://github.com/bobbyroe/Refracting-Noise) |
| 3. Simple Particle Effects | **Pulso atomizado** e **Rastro fosforescente.** Um anel se dispersa por proximidade, e pontos podem marcar os passos. | [Projeto](https://github.com/bobbyroe/Simple-Particle-Effects) |
| 4. Animated Text Effect | **Sinal de luz.** Uma indicação flutuante orienta o jogador até um ponto que pode ser alcançado. | [Projeto](https://github.com/bobbyroe/animated-text-effect) |
| 5. Computer Vision | **Constelação de mira.** A mira usa posição do cursor ou do dedo para ligar pontos. O reconhecimento de gestos pela câmera permanece como estudo. | [Projeto](https://github.com/bobbyroe/computer-vision) |
| 6. 3D Globe with Three.js | **Globo de orientação.** Uma esfera pontilhada mostra a direção do deslocamento desde que o modo começou. | [Projeto](https://github.com/bobbyroe/3d-globe-with-threejs) |
| 7. Physics with Rapier and Three | **Campo elástico** e **Salto leve.** O primeiro usa repulsão procedural em esferas locais. O segundo altera a gravidade do personagem no controle existente. | [Projeto](https://github.com/bobbyroe/physics-with-rapier-and-three) |
| 8. Satisfying Dice Physics | **Dado do acaso.** Um dado com trajetória animada para na face sorteada e informa seu valor. | [Projeto](https://github.com/bobbyroe/satisfying-dice-physics) |
| 9. Flythrough Wireframe Wormhole | **Túnel de trama.** O jogador atravessa anéis e muda a cor do túnel ao completar a passagem. | [Projeto](https://github.com/bobbyroe/flythru-wireframe-wormhole) |
| 10. Code Art Sprites | **Sinal de luz.** Um sprite gerado no navegador acompanha um objetivo de percurso. | [Projeto](https://github.com/bobbyroe/code-art-sprites) |
| 11. Dynamic 3D Art | **Polígonos reativos.** A composição muda conforme o jogador se aproxima. | [Projeto](https://github.com/bobbyroe/Dynamic-3D-Art) |
| 12. Vertex Earth | **Globo de orientação** e **Constelação de mira.** Pontos representam posição relativa ou alvos para conectar. | [Projeto](https://github.com/bobbyroe/vertex-earth) |
| 13. Transition Effect | **Janela cromática** destaca a cena. **Ecos ocultos** usa a máscara para revelar e coletar cristais no mundo. | [Projeto](https://github.com/bobbyroe/transition-effect) |
| 14. Metaballs with Physics | **Gotas em fusão.** Esferas iluminadas se aproximam e se afastam seguindo a entrada. A fusão usa sobreposição de volumes simples. | [Projeto](https://github.com/bobbyroe/Metaballs-with-Physics) |
| 15. Interactive Exploding Model | **Escultura em suspensão.** As peças da Clara Camarão se afastam e recuperam o estado anterior. | [Projeto](https://github.com/bobbyroe/interactive-exploding-model) |
| 16. Pretty Polygons | **Polígonos reativos.** Formas giratórias respondem à exploração do mosaico. | [Projeto](https://github.com/bobbyroe/pretty-polygons) |
| 17. Mocap Animation | **Arranque de cor** e **Salto leve** alteram o ritmo do personagem usando a animação procedural existente. A integração de um clipe mocap permanece como estudo. | [Projeto](https://github.com/bobbyroe/mocap-animation) |
| 18. Random Abstract Blocks | **Grade reativa.** Blocos instanciados variam de altura e acendem quando o jogador pisa perto. | [Projeto](https://github.com/bobbyroe/Random-Abstract-Blocks) |
| 19. Fireflies | **Vaga-lumes de trilha.** O jogador recolhe luzes pelo contato com elas. | [Projeto](https://github.com/bobbyroe/fireflies/tree/floating) |
| 20. Noise Grid | **Grade reativa.** Uma onda percorre a grade e a proximidade altera altura e cor. | [Projeto](https://github.com/bobbyroe/noise-grid) |
| 21. Three.js Painting Effects | **Pintura efêmera.** Uma rodada de pintura sobre a Clara é descartada ao encerrar, recuperando as marcas anteriores. | [Projeto](https://github.com/bobbyroe/Three.js-Painting-Effects) |
| 22. Spinning Neon Cubes | **Polígonos reativos** e **Grade reativa.** Rotação e cor individual ajudam a tornar cada célula legível durante o percurso. | [Projeto](https://github.com/bobbyroe/Spinning-Neon-Cubes) |
| 23. Wormhole Effect | **Túnel de trama.** A passagem temporária aparece diante do jogador e some ao fim da rodada. | [Projeto](https://github.com/bobbyroe/wormhole-effect) |

## Os 18 tópicos

| Estudo | Aplicação no laboratório | Trecho |
| --- | --- | --- |
| 1. Vidro líquido | **Lente de vidro.** A forma de vidro se deforma e pode ser deslocada. | [0:01](https://youtu.be/1sCM20JLDqc?t=1) |
| 2. Preto e branco e profundidade de campo | **Contraste de cena.** A gradação temporária destaca contornos. Profundidade de campo permanece como estudo de compositor. | [1:06](https://youtu.be/1sCM20JLDqc?t=66) |
| 3. Física interativa com colisor | **Campo elástico.** As esferas reagem à posição do personagem, e o cursor também direciona **Gotas em fusão**. | [1:56](https://youtu.be/1sCM20JLDqc?t=116) |
| 4. Toro em desintegração | **Pulso atomizado.** O anel vira uma nuvem ao aproximar-se e volta a se recompor. A versão do laboratório usa pontos WebGL2. | [2:28](https://youtu.be/1sCM20JLDqc?t=148) |
| 5. Composição de primitivas | **Trama de luz** e **Polígonos reativos.** Os passos mudam o desenho geométrico temporário. | [2:44](https://youtu.be/1sCM20JLDqc?t=164) |
| 6. JavaScript, pontos e shaders | Estudo técnico aplicado à atualização de buffers da **Constelação de mira** e dos **Vaga-lumes de trilha**. | [3:16](https://youtu.be/1sCM20JLDqc?t=196) |
| 7. FBX com vaga-lumes | **Vaga-lumes de trilha.** O personagem em movimento coleta pontos luminosos sem substituir seu rig. | [4:04](https://youtu.be/1sCM20JLDqc?t=244) |
| 8. Composição de efeito fluido | **Janela cromática** e **Gotas em fusão** exploram distorção aparente e movimento fluido. A composição multipasse permanece como estudo. | [4:22](https://youtu.be/1sCM20JLDqc?t=262) |
| 9. Composição generativa | **Polígonos reativos.** Uma malha instanciada varia cor, altura e rotação em resposta ao percurso. | [4:55](https://youtu.be/1sCM20JLDqc?t=295) |
| 10. Meta Cube | **Grade reativa.** Atualiza matriz e cor por instância enquanto o efeito está ativo. | [5:27](https://youtu.be/1sCM20JLDqc?t=327) |
| 11. Variações de física com Rapier | **Dado do acaso** e **Campo elástico.** Os protótipos usam simulação local simples. | [5:58](https://youtu.be/1sCM20JLDqc?t=358) |
| 12. GLSL para TSL | A rota de [máscara TSL](../quatro-momentos/mascara-tsl.html) fica em `quatro-momentos/` para testar composição e fallback. **Gotas em fusão** mantém a cena do Metaverso no renderer r170. | [6:28](https://youtu.be/1sCM20JLDqc?t=388) |
| 13. Sombras e shadow bias | Estudo técnico para comparar a legibilidade e o custo de sombras de **Polígonos reativos** antes de habilitá-las. | [7:03](https://youtu.be/1sCM20JLDqc?t=423) |
| 14. Pintura com raycaster | **Pintura efêmera.** O pincel usa os controles de pintura integrados na Clara e devolve as marcas anteriores. | [7:52](https://youtu.be/1sCM20JLDqc?t=472) |
| 15. Trilhas e pós-processamento | **Rastro fosforescente.** Pontos de passos formam uma pós-imagem de geometria temporária. | [8:24](https://youtu.be/1sCM20JLDqc?t=504) |
| 16. Mãos com MediaPipe | **Constelação de mira** responde ao apontamento local. A entrada por webcam fica como estudo separado. | [8:58](https://youtu.be/1sCM20JLDqc?t=538) |
| 17. Máscara de cena | **Ecos ocultos** revela cristais quando a lente aponta para eles. O laboratório de composição de cenas em TSL segue em `/quatro-momentos/mascara-tsl.html`. | [10:08](https://youtu.be/1sCM20JLDqc?t=608) |
| 18. Reflexos e composição | **Lente de vidro.** Compara transmissão no desktop com o material translúcido de menor custo no perfil de toque. | [10:41](https://youtu.be/1sCM20JLDqc?t=641) |
