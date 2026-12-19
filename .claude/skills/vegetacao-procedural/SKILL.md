---
name: vegetacao-procedural
description: Gera árvores e bosques procedurais em three.js para o site viniverso (cajueiro de Pirangi, manguezal de Rhizophora e outras espécies), numa página única com rede de nós no estilo Houdini, texturas PBR feitas por código, casca triplanar sem costura, terreno analítico, LOD por blocos, vizinhos instanciados e billboards, vento, bichos, clima, som por código, exportação STL/OBJ/GLB e testes sem navegador. Use quando o pedido for criar ou evoluir uma planta, árvore ou paisagem vegetal procedural no site, ou adaptar o cajueiro ou o manguezal para outra espécie a partir de fotos e referências.
---

# Vegetação procedural no viniverso

Este é o método que fez o cajueiro procedural de Pirangi (`cajueiro/index.html`) e o manguezal de mangue-vermelho (`manguezal/index.html`). Para uma espécie nova, comece copiando a página mais parecida e troque só o que é da espécie: o gerador, as texturas, o chão e os bichos. O resto (mundo, LOD, vizinhos, clima, som, exportação, painel) já serve.

## Regras do usuário que valem sempre

- Vista de fora: o objeto de frente, enchendo uns 90% da tela (`distEnquadrar(..., 0.9)`). Quando ele manda um recorte de print, é o recorte que deve encher a tela.
- Nunca mude um enquadramento de câmera que ele não pediu para mudar. Ao mexer num elemento, deixe as outras câmeras como estavam e diga as posições antes e depois nas notas.
- Menus fechados ao carregar, atrás de um botão "⋯". Barra embaixo com no máximo três botões.
- Trabalhe e faça commits num branch próprio (`experimento/...`). Publicar no `main` (o site) espera o sim dele. A página nova fica numa pasta fora do menu.
- Tudo é gerado por código na página: sem modelos, texturas ou sons de terceiros. Quando citar uma referência (foto, Plant Catalog, SpeedTree), use só como guia de parâmetros e diga isso na página.
- Textos da página e do relatório em português, frases inteiras, sem jargão.

## Estrutura da página (um arquivo só)

Mantenha os marcadores, porque os testes cortam a página por eles:

```
<script type="importmap"> three@0.170.0 do jsdelivr </script>
// NUCLEO-START
  utilidades (rng32, smooth...), terreno analítico, ruído que emenda,
  texturas (casca, folhas, chão), gerar(P), malhaTubos/particionar, folhagem(P,G),
  distEnquadrar, criarMundo(renderer,opt)
// NUCLEO-END
  zipar (zip sem compressão para OBJ/GLB)
// APP-START
  NOS (rede de nós), painel, câmeras, andar, exportar, SOM, clima, laço
// APP-END
```

## Passo a passo para uma espécie nova

1. **Olhe as referências antes de escrever código.** Liste o que define a espécie nas fotos: arquitetura do tronco, como os galhos se dividem, o que toca o chão, forma e cor das folhas, frutos ou sementes, chão, água, bichos. Se houver prints de um programa (Plant Catalog, SpeedTree), copie a lista de parâmetros como nomes dos controles.
2. **Rede de nós.** `gerar(P)` é uma cadeia de nós; cada nó chama `no(k, P.nsAlgo)`, que reinicia o sorteio com a semente da árvore mais a semente do nó. Assim "Variar este nó" muda só aquela etapa. Os controles ficam em `NOS` no APP: `[chave, rótulo, min, max, passo, padrão, unidade]`.
3. **Tubos.** Todo galho, tronco e raiz é uma lista de nós `[x,y,z,raio,tempo]` passada para `add(nos, tipo, passo, extra)`, que suaviza (Chaikin) e reamostra. `extra.tom` (número ou `[r,g,b]`) clareia ou tinge a casca daquele tubo (galho seco, caule verde). O `tempo` faz a animação de crescimento (`uGrow`).
4. **Curvas controladas, não física.** Para o que precisa acabar num lugar certo (raiz que entra na lama, braço que encosta no chão), use uma curva cúbica do ponto de saída ao ponto de chegada, com a barriga controlada por parâmetros (curvatura, tropismo) e uma onda lateral leve. Garanta distância mínima proporcional à altura de saída, senão viram ganchos.
5. **Preenchimento.** Depois do crescimento principal, um nó confere uma grade: onde falta coisa (galho na altura dos olhos no cajueiro, arco de raiz no mangue, teto de folhas), um tubo novo sai do vizinho mais perto e atravessa o vão. Limite a distância da fonte (2 a 3 m) e o total, e marque o que foi criado para não repetir.
6. **Folhas.** Cartões instanciados com um atlas de dois quadros desenhado por código (`texFolhas`), cada quadro com rosetas da folha da espécie (`pintaFolha` desenha o contorno, a nervura, a borda e o brilho). Cor por cartão (`tinta`) com manchas da copa; saúde e desfolha tiram cartões e amarelam. Uma camada de preenchimento fecha o domo da copa.
7. **Texturas PBR por código.** `ruido(seed)` repete sem emenda; `normalDeAltura` tira a normal do relevo; `mips` faz os mipmaps à mão para o recorte das folhas não sumir de longe. Períodos sempre inteiros em cada eixo, senão aparece costura.
8. **Casca triplanar.** O shader `casca()` projeta cor, normal e rugosidade pela posição no mundo nos três eixos; não tem costura em junções nem onde o galho afina. Efeitos que dependem da altura do chão (barro, faixa da maré, molhado) usam `terra()` no shader.
9. **Terreno analítico.** `terra(x,z)` é uma soma de ondas (e, no mangue, canais em gaussiana que serpenteiam) escrita duas vezes, em JS e em GLSL (`GLSL_TERRA`), com a mesma conta. A árvore pousa somando `terra()` a cada ponto; chão, água, bichos e câmera usam a mesma função.
10. **Mundo.** Chão longe em anéis + grade fina que segue a câmera (com o relevo da textura deslocando a malha perto). LOD por blocos (`particionar`, células de 8 a 10 m): perto ganha mais anéis, lados e relevo real da casca. Vizinhos: 4 variantes da mesma `gerar` com orçamento baixo, instanciadas até uns 80 a 130 m, e billboards de 8 ângulos até a névoa. Na vista de fora, os vizinhos entre a câmera e a árvore, e os encostados nela, somem (`CORREDOR`).
11. **Vida.** Folhas caindo, pássaros, bichos no chão e nos galhos, frutos ou sementes caindo com som de onde caíram. Cada bicho tem estados simples (parado, anda, foge) e respeita o chão e a água.
12. **Clima e hora.** Sol, nublado e chuva; a hora move o sol e muda céu, luz e névoa; "Passar o tempo" anda 1 hora a cada 30 s. No mangue a maré anda junto (ciclo de 12,42 h).
13. **Som por código** (WebAudio, começa no primeiro toque): laços de ruído que emendam (vento, folhas, chuva, água), eventos (passarinho, estalos, queda de fruto), música pentatônica sem loop. Botão "Som" guardado no localStorage.
14. **Exportação.** STL direto; OBJ e GLB dentro de .zip (a lista de downloads do Claude não aceita .obj/.glb soltos). Metros, chão em y = 0. Tubos sobrepostos: avise que um DynaMesh no ZBrush junta tudo.
15. **Celular.** `MOB` corta orçamentos (galhos, raízes, folhas, vizinhos, sombra 2048) e baixa a resolução se os quadros passarem de 24 ms.

## Testes (sempre antes de mostrar)

- **Núcleo em node**: monte um módulo com o trecho entre os marcadores (ou com as partes) e rode `gerar` com os padrões e com os extremos dos controles. Confira: nenhum NaN em pontos, raios e malha; determinismo (mesma semente, mesmo resultado); raízes terminando abaixo do chão; contagem de triângulos para desktop e celular.
- **Renders sem tela**: `npm i three@0.170.0 @sparticuz/chromium puppeteer-core` (o Chrome vem dentro do pacote; o CDN do Playwright e o jsdelivr não abrem aqui). Sirva os módulos do three a partir de `node_modules` interceptando as requisições, abra a página com `?teste` e use os ganchos `window.__mg` (`passo(n,dt)`, `setModo`, `poeMare`, `clima`, `png()`). No modo teste o laço não roda sozinho: o swiftshader é lento, então desligue a animação de crescimento (`mundo.uGrow.value=1e9`) em vez de passar dezenas de quadros, e rode em segundo plano.
- Olhe as imagens e compare com as referências antes de dizer que ficou bom. Diga no relatório o que não foi testado (navegador de verdade, iPhone, fps, áudio tocando).

## Onde guardar

- Fonte em partes e scripts de montagem em `/mnt/project-files/<projeto>/fonte/`, porque o disco da sessão some.
- Notas de trabalho em `/mnt/project-files/.task-notes/<thread>/working-notes.md`, com o que mudou, câmeras antes e depois, triângulos e o que foi testado.
- Prévia: artefato privado do Claude com a página inteira.

Detalhes de cada espécie já feita: `references/cajueiro.md` e `references/manguezal.md`.
