# Cabeça GNM no site: levantamento e teste (20/12/2026)

Pedido: testar o repositório google/GNM numa branch experimental do viniverso.
Resultado: página `cabeca-gnm/` (fora do menu), three.js 0.170 por importmap, sem build.

## O que foi conferido

| Candidato | Licença | Último commit | Motor | Requisitos de GPU | Peso | Veredito | Testado onde |
|---|---|---|---|---|---|---|---|
| google/GNM | Apache-2.0 (LICENSE) | 19/12/2026 | Python (NumPy, JAX, PyTorch, TF); render com Mitsuba | não roda no navegador | pesos no Hugging Face (google/gnm-v4), bloqueado neste ambiente | fonte do modelo e do amostrador; não entra no site direto | só leitura do código |
| google/xrblocks, samples/avatar_lab/gnm | Apache-2.0 | 16/12/2026 | three.js 0.186 + SDK XR Blocks (lit, uikit) | WebGL2; skinning e expressão na CPU a cada mudança | 35 MB de dados int8 | referência da conta em JS; exige upgrade do three e o SDK, então não serve como está | só leitura do código |
| xrblocks/assets-gnm | Apache-2.0 | 26/08/2026 | dados (contêiner GNMW, GNM 3.0) | – | 35 MB + 2,7 MB do amostrador | base dos nossos dados; servido pelo githack, frágil para o site | convertido aqui |
| **cabeca-gnm (nossa)** | Apache-2.0 nos dados e na conta (ver `cabeca-gnm/gnm-modelo.js.LICENSE.txt`) | esta branch | three.js 0.170, WebGL2 puro | nenhuma extensão obrigatória; `EXT_color_buffer_float` só para o reflexo do ambiente (sem ela cai para luz simples) | completo 9,9 MB, leve 5,2 MB, amostrador 1,3 MB (gzip); 3 chamadas, 35.324 triângulos, 21 morph targets | **integrar**: rosto e expressões na GPU, exporta GLB com rig | Chrome headless com GPU por software (abaixo) |

O README do GNM diz que as bases de identidade e expressão da cabeça são as mesmas na 3.0 e na 4.0.

## Como ficou

- Dados esparsos: cada bloco guarda só os vértices que mexe (olho esquerdo, olho direito, parte de baixo do rosto, língua, pupilas, cabeça, olhos, dentes). Sem perda em relação ao int8 do XR Blocks: 35 MB viram 14,8 MB, e 9,9 MB com gzip.
- Modo leve: 80 dos 170 componentes da cabeça (os mais importantes no amostrador), 20 dos 80 dos dentes e 60% de cada bloco de expressão. Diferença para o completo com parâmetros sorteados: 0,33 mm em média, 2,0 mm no pior vértice.
- Expressões: as 20 do amostrador do GNM (média de cada classe) mais "olhos fechados" viram morph targets com normais. Identidade fica na CPU (soma incremental por componente). Pescoço, cabeça e olhos são ossos de um SkinnedMesh.
- Vivo: pisca, respira, troca de expressão e o olhar segue o ponteiro, tudo na GPU.
- Escolha automática: modo leve com economia de dados, conexão 2g/3g, `deviceMemory` ≤ 4 GB ou celular de tela pequena. Depois de aquecer, se o p50 passar de 40 ms: resolução 1×, depois materiais simples, depois modo leve. Se o contexto WebGL cair, recarrega com `#leve`. A tela mostra o modo e o motivo.
- Exporta GLB (esqueleto + 21 expressões), OBJ em metros e STL em milímetros.
- `ferramentas/converter_gnm.py` refaz os três arquivos de `dados/` a partir do assets-gnm (conferido: saída idêntica).

## Medido

Tudo aqui foi medido no contêiner do Claude (2 núcleos, sem GPU). Quadros por segundo com SwiftShader/llvmpipe não valem como desempenho.

- Conta do JS esparso contra referência densa em NumPy (identidade, expressão e pose sorteadas): diferença máxima 0,0001 mm no completo.
- GPU (morph + skinning do three.js) contra a conta da CPU do GNM, com expressão e pose: diferença máxima 0,00003 mm.
- Tempos de CPU no Chrome headless: montar as 21 expressões em 180 a 220 ms (completo) e 127 a 137 ms (leve). Trocar a identidade inteira: 19 ms no Node.
- Sem erros de script nem bloqueio de CSP em 1280×720 e 390×844. Simulando aparelho sem `EXT_color_buffer_float`: carrega, com luz simples.
- Escolha automática testada escondendo o nome da GPU por software: baixou a resolução para 1×. Perda de contexto forçada: voltou no modo leve.

## Falta medir

- p50/p95 de tempo de quadro, chamadas e memória no PC do laboratório (RTX 4060 Ti) e no celular.
- Tempo de download real pelo GitHub Pages.

## Limites

- O amostrador foi treinado com gênero binário e quatro grupos (Oriente Médio, asiático, branco, negro). Não há grupo indígena: para o Felipe Camarão e os Potiguara o rosto precisa ser ajustado nos controles de forma ou esculpido depois.
- A malha é aberta no pescoço, com olhos, dentes e língua soltos: para imprimir, fechar e cortar antes (skill casca-pecas-impressao-3d).
