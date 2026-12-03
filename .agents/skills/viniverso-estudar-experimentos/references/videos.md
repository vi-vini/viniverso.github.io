# Vídeos fornecidos para estudo

Descrições consultadas pelo vidIQ. No segundo vídeo, as marcas de tempo vêm da transcrição e indicam onde cada assunto aparece. As aplicações no Viniverso são propostas nossas.

| Vídeo e ponto de estudo | Recurso do autor | Primeira aplicação no Viniverso |
| --- | --- | --- |
| [23 Cool Three.js Projects](https://youtu.be/63o2gHHgeH4), Robot Bobby. **Esculturas que respondem ao toque e efeitos de cena.** | 23 repositórios na descrição. Foram verificados como MIT os exemplos de [modelo desmontável](https://github.com/bobbyroe/interactive-exploding-model), [partículas](https://github.com/bobbyroe/Simple-Particle-Effects) e [Rapier](https://github.com/bobbyroe/physics-with-rapier-and-three). | Começar pela inspeção reversível de peças de uma escultura. |
| [18 Three.js Projects](https://youtu.be/1sCM20JLDqc), Robot Bobby. **Interação, materiais e composição com TSL.** | [Playlist de vídeos completos](https://www.youtube.com/playlist?list=PLb9_Nx5huIwlyl2_73rTw_hEFZPDpx0_B). A descrição do compilado não aponta para um repositório único. Consulte a descrição de cada tutorial para achar código e licença. | Testar uma máscara que revela uma camada de cena, em uma rota WebGPU isolada. |
| [Three.js Tutorial: Painting with Decals](https://youtu.be/U-49rfq1dsw), Robot Bobby. **Pintura por projeção na superfície.** | [Código MIT](https://github.com/bobbyroe/painting-with-decals) com raycasting, texturas de pincel e decals. O exemplo usa uma página HTML e módulos JavaScript. | Carimbo temporário em uma escultura do jogo, com toque e opção de limpar. |
| [Anime Water Shader in Three.js (Free Code)](https://youtu.be/v5YoO8gPYPQ), Cortiz Dev. **Água estilizada que reage ao contato.** | O link antigo redireciona para [Stylized Components](https://github.com/cortiz2894/stylized-components), com [licença MIT](https://github.com/cortiz2894/stylized-components/blob/main/LICENSE). O módulo [WaterFloor](https://github.com/cortiz2894/stylized-components/tree/main/src/components/waterFloor) usa cáusticas procedurais, efeitos em camadas e ondulações. | Emitir anéis no ponto em que o jogador toca a água existente, com comparação por parâmetro. |
| [I Built a GPU Grass System in Three.js](https://youtu.be/Pqyu7-DDmOM), Cortiz Dev. **Vegetação instanciada que reage a vento e pisadas.** | [GrassField](https://github.com/cortiz2894/stylized-components/tree/main/src/components/grassField) no mesmo projeto MIT. O autor mostra [instanciamento](https://youtu.be/Pqyu7-DDmOM?t=93), [distribuição](https://youtu.be/Pqyu7-DDmOM?t=120), [vento](https://youtu.be/Pqyu7-DDmOM?t=195) e [pisoteio](https://youtu.be/Pqyu7-DDmOM?t=392). | Usar uma área pequena de restinga, com vento por padrão e dobra perto dos pés. |

O projeto do Cortiz declara Three.js `^0.182.0` e usa React Three Fiber, Drei e Leva. No Metaverso V, os primeiros testes aproveitam a lógica dos efeitos com a cena e o renderer Three.js r170 existentes. Licenças verificadas acima cobrem o código dos repositórios indicados. Confira os termos de cada modelo, textura e outro asset antes de distribuí-lo. [Dependências do Stylized Components](https://github.com/cortiz2894/stylized-components/blob/main/package.json)

## Os 23 exemplos do primeiro vídeo

A descrição organiza os projetos por nome. Os links são os publicados pelo autor. A verificação de licença nesta rodada se restringiu aos três exemplos destacados na tabela.

1. [Animated Line Art](https://github.com/bobbyroe/Animated-Line-Art)
2. [Refracting Noise](https://github.com/bobbyroe/Refracting-Noise)
3. [Simple Particle Effects](https://github.com/bobbyroe/Simple-Particle-Effects)
4. [Animated Text Effect](https://github.com/bobbyroe/animated-text-effect)
5. [Computer Vision](https://github.com/bobbyroe/computer-vision)
6. [3D Globe with Three.js](https://github.com/bobbyroe/3d-globe-with-threejs)
7. [Physics with Rapier and Three](https://github.com/bobbyroe/physics-with-rapier-and-three)
8. [Satisfying Dice Physics](https://github.com/bobbyroe/satisfying-dice-physics)
9. [Flythrough Wireframe Wormhole](https://github.com/bobbyroe/flythru-wireframe-wormhole)
10. [Code Art Sprites](https://github.com/bobbyroe/code-art-sprites)
11. [Dynamic 3D Art](https://github.com/bobbyroe/Dynamic-3D-Art)
12. [Vertex Earth](https://github.com/bobbyroe/vertex-earth)
13. [Transition Effect](https://github.com/bobbyroe/transition-effect)
14. [Metaballs with Physics](https://github.com/bobbyroe/Metaballs-with-Physics)
15. [Interactive Exploding Model](https://github.com/bobbyroe/interactive-exploding-model)
16. [Pretty Polygons](https://github.com/bobbyroe/pretty-polygons)
17. [Mocap Animation](https://github.com/bobbyroe/mocap-animation)
18. [Random Abstract Blocks](https://github.com/bobbyroe/Random-Abstract-Blocks)
19. [Fireflies](https://github.com/bobbyroe/fireflies/tree/floating)
20. [Noise Grid](https://github.com/bobbyroe/noise-grid)
21. [Three.js Painting Effects](https://github.com/bobbyroe/Three.js-Painting-Effects)
22. [Spinning Neon Cubes](https://github.com/bobbyroe/Spinning-Neon-Cubes)
23. [Wormhole Effect](https://github.com/bobbyroe/wormhole-effect)

## Os 18 tópicos do segundo vídeo

1. Vidro líquido com física, transmissão e espessura. [0:01](https://youtu.be/1sCM20JLDqc?t=1)
2. Pós-processamento em preto e branco e profundidade de campo. [1:06](https://youtu.be/1sCM20JLDqc?t=66)
3. Física interativa com colisor que segue o cursor e plano de raycast. [1:56](https://youtu.be/1sCM20JLDqc?t=116)
4. Desintegração de um toro com partículas e brilho em TSL. [2:28](https://youtu.be/1sCM20JLDqc?t=148)
5. Composição de primitivas com variação aleatória. [2:44](https://youtu.be/1sCM20JLDqc?t=164)
6. Fundamentos de JavaScript aplicados a materiais de pontos e shaders. [3:16](https://youtu.be/1sCM20JLDqc?t=196)
7. Animação de um modelo FBX junto com efeito de vaga-lumes. [4:04](https://youtu.be/1sCM20JLDqc?t=244)
8. Efeito fluido com compositor de pós-processamento. [4:22](https://youtu.be/1sCM20JLDqc?t=262)
9. Composição generativa com variações de geometria e cor. [4:55](https://youtu.be/1sCM20JLDqc?t=295)
10. Meta Cube com `InstancedMesh`, ruído e cor por instância. [5:27](https://youtu.be/1sCM20JLDqc?t=327)
11. Variações de física com Rapier, modelos e formas diferentes. [5:58](https://youtu.be/1sCM20JLDqc?t=358)
12. Conversão de um shader GLSL para TSL com esferas animadas. [6:28](https://youtu.be/1sCM20JLDqc?t=388)
13. Configuração de sombras e ajuste de `shadow bias`. [7:03](https://youtu.be/1sCM20JLDqc?t=423)
14. Pintura sobre malha com raycaster e decals. [7:52](https://youtu.be/1sCM20JLDqc?t=472)
15. Pós-processamento WebGPU, trilhas, bloom e outros nós TSL. [8:24](https://youtu.be/1sCM20JLDqc?t=504)
16. Mãos como controle com webcam, MediaPipe e colisores Rapier. [8:58](https://youtu.be/1sCM20JLDqc?t=538)
17. Máscara de cena guiada pela física com WebGPU e render targets. [10:08](https://youtu.be/1sCM20JLDqc?t=608)
18. Ajuste de composição e reflexos de esferas de vidro com ajuda de um agente. [10:41](https://youtu.be/1sCM20JLDqc?t=641)
