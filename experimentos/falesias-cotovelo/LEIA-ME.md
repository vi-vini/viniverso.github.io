# Falésias de Cotovelo (experimento)

Falésia de barro inspirada na praia de Cotovelo, Parnamirim/RN, toda feita por código, sem foto nem textura no arquivo. Fora do menu do site. **Celular em pé primeiro.**

Segurar o dedo: chove, os sulcos se abrem, o barro desce e a parede recua. Solta: o sol volta.

- `?expo`: sem botões; depois de 12 s sem toque ela chove sozinha e troca de trecho.
- `?medir`: números na tela.
- `#semente,chuva`: guarda o trecho (ex.: `#42,0.40`).

Como funciona:
- `forma.js`: a forma, numa função de altura em GLSL. É onde se mexe em sulcos, faixa escura e barro escorrido.
- `principal.js`: a placa de vídeo assa altura, normal, oclusão e sombra em texturas (1536×512; 768×256 enquanto o tempo corre). A malha, o mato e as cores leem essas texturas. Só refaz quando algo muda.
- Pedras escuras: GeoloJS (MIT), igual a `../rochas/`.

A altura de 14 m é um palpite pela foto, não uma medida. Cores aproximadas das medidas numa foto de referência de 11/12/2026, que não está no repositório.

Precisa de textura de meia precisão renderizável (EXT_color_buffer_float ou half_float); sem ela, mostra um aviso.

Testado no Chrome sem tela, GPU por software, 390×844 e 1280×720, sementes 11, 42 e 300: sem erro de console. **Desempenho em celular: não medido.**
