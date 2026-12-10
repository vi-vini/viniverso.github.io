# Nuvens leves na Baía da Traição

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

## Pontos propostos após a rodada 1

Comparar, na mesma câmera e com a mesma semente, distribuição de 64, 112 e 160 instâncias, tamanhos máximos e contraste ao pôr do sol. Fazer uma medição isolada de draw calls e tempo de quadro, seguida de teste em Android e iPhone reais. Se a aparência do atlas não atingir o padrão desejado, testar uma camada do Drei adaptada a Three.js puro em uma bancada separada e comparar custo e licença antes de integrar.

## Rodada 2 — referência filmada pelo usuário

O vídeo pessoal `IMG_5825.mov`, enviado em 8/12/2026, foi analisado como **referência**, sem incorporá-lo ao repositório. Em cerca de nove segundos, o enquadramento percorre uma cobertura extensa cinza/lilás, com bordas difusas e recortadas, grupos menores e esparsos abaixo dela, luz amarela filtrada junto ao horizonte e trechos claros de céu. Os cúmulos do modo `?nuvens=1` são claros, isolados, repetitivos e deixam o alto do céu quase vazio; por isso ficaram visualmente distantes do vídeo.

Entre panoramas CC0 examinados, [Belfast Sunset (Pure Sky)](https://polyhaven.com/a/belfast_sunset_puresky) foi a referência mais próxima da combinação de cobertura contínua, textura irregular e faixa quente. [Kloofendal Overcast (Pure Sky)](https://polyhaven.com/a/kloofendal_overcast_puresky) mostrou uma cobertura cinza mais clara, mas quase sem os grupos inferiores; [Industrial Sunset (Pure Sky)](https://polyhaven.com/a/industrial_sunset_puresky) apresentou mais aberturas azuis. A escolha é estética e experimental, não uma representação do céu histórico da Baía da Traição.

O modo `?nuvens=2` aplica ao shader de céu já existente uma versão 2048 × 1024 WebP (34.424 bytes) do panorama tonemapped do Poly Haven. Ele não cria novos billboards ou passes de desenho. O sol desenhado pelo shader anterior é ocultado nesse modo para evitar dois discos solares. O céu original volta ao sair da cena. A primeira captura ficou muito escura sob a resposta de cor do jogo; a correção de luminosidade foi incorporada **ao asset**, evitando uma operação `pow` por pixel no shader. O arquivo é reproduzível com `python gerar-ceu-baia.py belfast_sunset_puresky.jpg`.

Comparação controlada: `q=leve&oceano=1`, cena 2, rota 3, câmera `[172.65,-53.8,143.33,-1.0,.2]`, semente `12453`, mesmo oceano FFT 128 e os mesmos navios. Foram capturadas as variantes `nuvens=1` e `nuvens=2` em Chromium/SwiftShader, no desktop 1280 × 720 e no celular emulado 390 × 844. [Desktop novo](evidencias/nuvens-video-desktop.webp) · [celular emulado novo](evidencias/nuvens-video-mobile.webp); as imagens antigas estão acima. Não houve erro JavaScript ou de shader nessas capturas.

Na medição isolada do fundo, `nuvens=1` exigiu **2 chamadas/1184 triângulos** (céu e billboards); `nuvens=2`, **1 chamada/960 triângulos** (só céu). A foto reduzida também elimina o atlas 2048 × 2048 da cena 2; sua textura RGB 2048 × 1024 ocupa até cerca de 8 MiB se decodificada como RGBA8, antes dos mipmaps. Isso não prova maior FPS: o panorama cobre mais pixels do céu. A medição de duração de desenho com SwiftShader ficou abaixo da resolução útil do temporizador e não permite concluir desempenho em GPU móvel.

Como diagnóstico aproximado de cor, a média RGB de uma faixa superior do vídeo foi `176/163/170`; no quadro antigo estável, `139/139/99`; com o panorama corrigido, `165/161/176`. As áreas e câmeras são diferentes, portanto esses números ajudam apenas a notar a mudança da tonalidade oliva para cinza/lilás. A forma contínua da cobertura e as bordas irregulares são a melhoria visual mais importante.

**Origem do asset:** fotografia por Dimitrios Savva, processamento por Greg Zaal e edição de céu por Jarod Guest. [Licença CC0 do Poly Haven](https://polyhaven.com/license). Fonte: `https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/belfast_sunset_puresky.jpg` (8192 × 4096); conversão local para WebP com redimensionamento Lanczos, gradação de luminância em espaço linear e qualidade 90. A imagem do usuário permaneceu apenas como referência de comparação.

Limitações já visíveis: o panorama é estático e não tem parallax ou evolução meteorológica. O brilho próximo ao horizonte e a direção da luz precisam ser vistos em outras rotas e horários. A textura comprimida é pequena para download, mas ocupa até cerca de 8 MiB decodificada em RGBA8, mais mipmaps, no dispositivo. Não há ainda medição em GPU física.

A troca da cena 2 para a 3 zerou `photoMix`, removeu o objeto do fundo e deixou `nuvens.active=false`; o retorno à cena 2 recarregou o panorama e deixou `active=true`. O console registrou dois avisos HTTP 404 de recursos durante essa navegação no servidor de prévia, sem exceção JavaScript; a textura do céu carregou em ambas as entradas. Os endereços desses recursos ainda precisam ser isolados se reaparecerem fora da prévia.

## Rodada 3 — estratocúmulos recortados na mesma chamada

Em 10/12/2026, a comparação com o vídeo pessoal mostrou que o modo `nuvens=2` preservava bem a cor lilás e o horizonte quente, mas sua cobertura era fina e uniforme demais. Uma máscara procedural de nuvens baixas foi testada fora da branch e descartada: produzia manchas grandes e artificiais. Entre 36 panoramas *Pure Sky* parcialmente nublados ou encobertos do Poly Haven inspecionados, [Farm Field (Pure Sky)](https://polyhaven.com/a/farm_field_puresky) ofereceu bordas mais irregulares e grupos escuros separados. Seu céu original era frio demais para a cena.

O modo **`?oceano=1&nuvens=3`** conserva a fotografia de Farm Field como detalhe local e aproxima apenas suas cores de grande escala do Belfast do modo 2. O asset é gerado com `python gerar-ceu-baia-composto.py farm_field_puresky.jpg belfast_sunset_puresky.jpg`: redução Lanczos para 2048 × 1024, a mesma correção de luminância do modo 2, desfoque gaussiano de raio 85 pixels em ambas as imagens e transferência de `0,82` da diferença de cor ampla. O resultado WebP tem **48.438 bytes**, contra **34.424 bytes** do modo 2. A versão de Farm Field sem transferência foi capturada na bancada e recusada por perder a luz amarela da Baía. Nenhuma biblioteca ou imagem nova é carregada em tempo de execução além desse WebP.

**Fontes e atribuição:** [Farm Field (Pure Sky)](https://polyhaven.com/a/farm_field_puresky), fotografia de Dimitrios Savva, processamento e edição de céu de Jarod Guest; [Belfast Sunset (Pure Sky)](https://polyhaven.com/a/belfast_sunset_puresky), autoria detalhada na rodada 2. Ambas sob [CC0 do Poly Haven](https://polyhaven.com/license). Os JPGs de origem são `https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/farm_field_puresky.jpg` e o endereço Belfast registrado na rodada 2. O vídeo do usuário foi usado apenas como referência privada, sem ser incorporado ou publicado.

| Medição controlada | `nuvens=2` | `nuvens=3` |
| --- | ---: | ---: |
| Fundo isolado, duas amostras, chamadas/triângulos | 1 / 960 | 1 / 960 |
| Cena inteira, celular emulado, chamadas/triângulos | 85 / 631.001 | 85 / 631.001 |
| Imagem transferida | 34.424 bytes | 48.438 bytes |
| Textura decodificada | 2048 × 1024 | 2048 × 1024 |

Parâmetros A/B: `q=leve&oceano=1`, cena 2, rota 3, câmera `[172.65,-53.8,143.33,-1.0,.2]`, semente `12453`, mesmo oceano FFT 128 e mesmos assets; desktop 1280 × 720 e celular emulado 390 × 844 com toque. [Captura desktop do modo 3](evidencias/nuvens-recortadas-desktop.webp) · [captura móvel do modo 3](evidencias/nuvens-recortadas-mobile.webp). As [capturas anteriores do modo 2](evidencias/nuvens-video-desktop.webp) permitem comparação visual. O modo 3 apresentou uma faixa superior cinza/lilás mais extensa e nuvens mais recortadas, inclusive um grupo escuro separado à esquerda; ainda há menos recortes baixos do que no vídeo. Não houve erro JavaScript nas quatro capturas. A ida da cena 2 à 3 desativou o panorama e o retorno o recarregou, tanto no desktop quanto no celular emulado.

Os totais desktop completos oscilaram entre 179 e 199 chamadas por carregamento progressivo e movimentação de outros objetos; não foram usados como diferença de custo das nuvens. A medição isolada interceptou os desenhos do fundo após sua conclusão e deu `1/960` nas duas variantes. A textura decodificada pode ocupar cerca de 8 MiB em RGBA8, antes dos mipmaps, em ambas. Os testes usaram **Chromium/SwiftShader, GPU por software**. Não há inferência de FPS, tempo de GPU, aquecimento ou duração de bateria em aparelho físico. O panorama segue **estático**; não há movimento meteorológico ou parallax.

## Rodada 4 — deriva discreta sem outro desenho

O modo **`?oceano=1&nuvens=4`** usa exatamente a textura e o shader do modo 3. Atualiza somente o uniforme `photoOffset` em `0,00006` volta por segundo de simulação (aproximadamente **1,3° por minuto**); a amostragem já usa `fract`, e o deslocamento volta ao valor inicial ao sair da cena. Uma alternativa que movia só a parte alta das nuvens foi comparada fora da branch. Um deslocamento forçado de `0,02` volta (cerca de 5,5 minutos à velocidade escolhida) não mostrou defeito evidente nas capturas desktop e móvel, mas exigia um `smoothstep` extra por pixel e cisalhava a fotografia. A rotação uniforme foi escolhida por conservar a forma dos grupos e a mesma instrução de amostragem do modo 3. A faixa quente do horizonte vem principalmente do céu original da cena e permaneceu no lugar nas capturas; a luz difusa embutida na foto se move junto com ela.

Teste integrado com `q=leve&oceano=1`, cena 2, rota 3, câmera `[172.65,-53.8,143.33,-1.0,.2]`, semente `12453`, oceano FFT 128, desktop 1280 × 720 e celular emulado 390 × 844. O panorama de **2048 × 1024** carregou em ambos, `photoOffset` avançou, não houve erro JavaScript, a saída para a cena 3 desativou a textura e a reentrada na cena 2 a recarregou. [Captura desktop](evidencias/nuvens-deriva-desktop.webp) · [captura móvel](evidencias/nuvens-deriva-mobile.webp). O custo geométrico e de download é o mesmo do modo 3: **uma chamada/960 triângulos no fundo** e **48.438 bytes** para o WebP. Os totais da cena inteira oscilaram com a carga progressiva de outros objetos e não servem para estimar o custo da deriva. Também aqui o Chromium usou **SwiftShader**, portanto não há medida de FPS ou tempo de GPU física. O efeito é uma rotação lenta de panorama, não uma simulação volumétrica de nuvens.

## Rodada 5 — enquadramento do céu no celular

Uma comparação adicional na **mesma página, cena, câmera e textura** variou apenas `photoOffset` entre `−0,08`, `−0,04` e `0`. No modo 3 anterior, `−0,08` deixava quase lisa a região alta visível na tela vertical; o grupo escuro ficava fora do quadro. Com `0`, uma nuvem irregular entra no alto, aparecem grupos menores abaixo e a faixa amarela segue visível perto do horizonte. [Comparação dos recortes móveis](evidencias/nuvens-orientacao-mobile.webp). No desktop, `0` desloca a massa escura para o centro esquerdo sem esconder os navios. A escolha é uma aproximação visual do vídeo pessoal, não uma reprodução dele.

Os modos 3 e 4 agora começam com `photoOffset=0`; o modo 2 mantém `−0,08` para comparação. [Novo quadro desktop](evidencias/nuvens-orientadas-desktop.webp) · [novo quadro móvel](evidencias/nuvens-orientadas-mobile.webp). Ambos os modos compostos foram recarregados na rota de teste acima: textura 2048 × 1024 ativa, nenhum erro JavaScript; no modo 4 o uniforme avançou e a troca para a cena 3 e volta funcionou em desktop e celular emulado. Só mudou o enquadramento, sem outro asset, shader, draw call ou triângulo. As medições ainda usam SwiftShader; a cor, o movimento e o desempenho continuam pendentes em aparelho físico.

## Próximo teste

Manter os modos 2, 3 e 4 como variantes experimentais até validação visual. Verificar a direção da deriva, o alinhamento do brilho, o zênite e as bordas panorâmicas ao arrastar a câmera; observar especialmente se a luz difusa da foto se afasta da iluminação dos navios em sessões longas. Em Android e iPhone físicos, medir tempo de quadro, memória, aquecimento e aparência com brilho de tela real antes de promover qualquer variante a padrão.
