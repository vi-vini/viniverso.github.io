# Rodadas do Metaverso V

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
