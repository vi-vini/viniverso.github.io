# Desempenho da pintura na Clara Camarão

Os materiais, as texturas e o recorte do pincel continuam sendo os mesmos do protótipo integrado. Nas peças densas, uma hierarquia de caixas limita a consulta ao volume do pincel, e o `DecalGeometry` recorta os triângulos candidatos. A hierarquia de cada peça é construída no primeiro carimbo naquela peça.

## Medição no mapa completo

Chromium com WebGL2 por software, viewport de 940 × 620. A comparação usou a mesma escultura, três rodadas com os mesmos 16 pontos por peça e 32 amostras depois da primeira rodada. Os tempos incluem o processamento do carimbo no JavaScript.

| Peça | Triângulos | Primeiro carimbo antes → depois | p95 depois da primeira rodada antes → depois |
| --- | ---: | ---: | ---: |
| Tronco | 73.187 | 328,9 → 185,6 ms | 189,8 → 63,7 ms |
| Saia | 188.567 | 384,6 → 291,9 ms | 543,3 → 94,7 ms |
| Bola do pé | 1.252 | 0,8 → 3,7 ms | 2,4 → 2,3 ms |

As assinaturas de posições, normais e UVs coincidiram nos 48 recortes comparados. As marcas acompanham a escultura quando as peças se separam, e a opção de limpar remove as geometrias criadas. Ainda falta repetir a medição de desempenho em um celular físico.

## Repetir

Abra `/metaverso3d/?estado=jogo&escultura=pintar` e aguarde a escultura carregar. Antes de pintar ou mover as peças, rode no console do navegador:

```js
const { medirPintura } = await import("../tests/pintura-metaverso.mjs");
const resultado = medirPintura(window.jogo);
console.table(resultado.map(({ recortes, ...tempos }) => tempos));
```

A sessão deve ser recarregada para medir novamente o primeiro carimbo, pois as hierarquias são reutilizadas durante a sessão. Compare `recortes` entre versões com a mesma pose e os mesmos assets. O commit de referência é `a6fce3ff`, na branch de integração.
