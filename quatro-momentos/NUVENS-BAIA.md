# Nuvens leves na Baía da Traição — primeira rodada

## Decisão e alternativas

A cena 2 tinha céu sem nuvens. A cena 1 já contém um atlas de 15 formatos usados, desenhados como billboards em uma única chamada com `InstancedBufferGeometry` (`mkNuvens`, em `index.html`). Reutilizá-lo na cena 2 cria um ponto de comparação com os mesmos materiais visuais do jogo, sem acrescentar dependências. É um **protótipo opt-in**, ativado por `?oceano=1&nuvens=1`; a cena publicada e o fluxo sem o parâmetro permanecem iguais.

Bibliotecas avaliadas em 8/12/2026:

| Candidato | Adequação | Decisão nesta rodada |
| --- | --- | --- |
| [pmndrs/drei Cloud](https://github.com/pmndrs/drei/blob/master/src/core/Cloud.tsx), MIT | Nuvens por segmentos instanciados e perfis variados; projeto em React Three Fiber | A abordagem serve de referência, mas a cena usa Three.js sem React. Trazer esse componente exigiria uma pilha adicional. |
| [@takram/three-clouds](https://github.com/takram-design-engineering/three-geospatial/tree/main/packages/clouds), MIT | Camadas volumétricas mais convincentes, compatíveis com Three.js recente | O custo de ray marching, passes temporais e dependências não justifica a primeira opção para celulares. Merece bancada isolada caso o atlas falhe visualmente. |
| [CK42BB/procedural-clouds-threejs](https://github.com/CK42BB/procedural-clouds-threejs), MIT | Guia de implementação com caminho de billboards para WebGL | Não é uma biblioteca de execução pronta; útil como estudo. |
| Atlas e `mkNuvens` do próprio jogo | 15 células de atlas, uma textura e uma chamada; já renderiza na cena 1 | Selecionado como referência leve da cena 2. A procedência do atlas deve ser confirmada antes de eventual publicação externa. |

Os 15 formatos são células diferentes de um atlas, não 15 espécies físicas de nuvem. A seleção atual aceita até oito instâncias por célula, totalizando **112**, em um domínio periódico de 20 km. O shader mantém a deriva ao vento e a iluminação do céu. A cena 2 não carrega a sombra das nuvens nem o terreno distante da cena 1. Ao sair da cena, a geometria, o material e a textura desse protótipo são descartados.

## Referência e teste A/B

- Rota: `quatro-momentos/?q=leve&oceano=1`, cena 2, rota 3 (barco), câmera fixa `[172.65,-53.8,143.33,-1.0,.2]` e semente aleatória `12453`. Variante: acrescentar `&nuvens=1`. A mesma cena, os mesmos navios, assets, oceano FFT 128 e qualidade leve foram usados em ambos os casos.
- Desktop emulado: Chromium/SwiftShader 1280 × 720. Sem nuvens: 182 chamadas e 710.463 triângulos na amostra; com nuvens: 180 chamadas e 710.681 triângulos. Sem erro JavaScript ou shader nas duas execuções.
- Celular emulado: viewport 390 × 844, toque e user agent móvel, Chromium/SwiftShader. Sem nuvens: 88 chamadas e 631.007 triângulos na amostra; com nuvens: 86 chamadas e 631.225 triângulos. Sem erro JavaScript ou shader nas duas execuções.
- Os totais da cena variam com a seleção e a animação dos demais objetos, por isso a diferença de chamadas **não é uma medida isolada do custo das nuvens**. Pela geometria, as 112 instâncias acrescentam até 224 triângulos e um envio de desenho quando visíveis. O atlas `.webp` tem aproximadamente 1 MB no repositório. Falta medir FPS, tempo de GPU e memória em aparelho físico.
- Isolando a cena de fundo na mesma sessão e alternando `mesh.visible` desligado/ligado quatro vezes, a medição foi **1/2/1/2 chamadas** e **960/1184/960/1184 triângulos**: acréscimo estável de uma chamada e 224 triângulos. Ainda é uma medição com SwiftShader, não uma medição de GPU móvel.
- A troca da cena 2 para a 3 removeu o objeto de nuvens (`active=false`, `matte=false`); ao voltar à cena 2, as 112 instâncias foram recriadas, sem erros JavaScript.
- Capturas da variante: [desktop](evidencias/nuvens-baia-desktop.webp) e [celular emulado](evidencias/nuvens-baia-mobile.webp). As nuvens aparecem acima e atrás dos navios; a escala e o contraste fortes precisam de avaliação visual antes de ativação padrão.

## Próxima rodada

Comparar, na mesma câmera e com a mesma semente, distribuição de 64, 112 e 160 instâncias, tamanhos máximos e contraste ao pôr do sol. Fazer uma medição isolada de draw calls e tempo de quadro, seguida de teste em Android e iPhone reais. Se a aparência do atlas não atingir o padrão desejado, testar uma camada do Drei adaptada a Three.js puro em uma bancada separada e comparar custo e licença antes de integrar.
