# Laboratório de tecido e animação

Rota experimental: `/laboratorio-tecido/` nesta branch. Não modifica a rota do jogo ou a página principal.

## Uso

- Arraste a capa com mouse ou toque; arraste o fundo para girar a câmera.
- **Importar FBX / GLB** aceita um personagem com animação Mixamo embutida. **Importar animação** aplica um segundo FBX/GLB ao personagem já carregado quando os nomes dos ossos ou nós coincidem. Se encontrar os ossos dos ombros, a capa acompanha os pontos de fixação. Sem esses ossos, fica na posição padrão. Texturas externas de FBX não são carregadas a partir de um arquivo isolado.
- **Abrir simulação NeDO** aceita o JSON gerado pelo conversor abaixo e reproduz os vértices simulados. Essa reprodução é uma cena separada: uma animação Mixamo arbitrária não corresponde automaticamente a uma simulação NeDO pré-calculada.
- Pause, ajuste o vento e reinicie. **Cena padrão** descarta os imports da memória.

## NeDO

O [Neural Deformable Optimizer](https://github.com/zhojyu/nedo) é de Jingyu Zhou, Chenyang Zhou, Junjie Cao, Miles Macklin e Anka He Chen, sob Apache-2.0. O código original usa Python, PyTorch, Warp e NVIDIA CUDA 12. `infer.py` grava `rollout.npz` com `positions`, `faces` e `times`. O navegador apenas reproduz esses quadros; a simulação interativa ao vivo desta bancada é um solucionador próprio de partículas e restrições, não o modelo neural NeDO. Nenhum código ou asset do projeto foi copiado.

Depois de executar o NeDO no ambiente CUDA indicado no repositório original:

```bash
python laboratorio-tecido/export_nedo.py outputs/ballet/rollout.npz ballet.nedo.json --stride 3
```

Use `--stride` para limitar quadros e `--scale` se o asset original não estiver em metros. O conversor exige NumPy e lê o arquivo sem `pickle`. Limites do visualizador: 900 quadros, 25 mil vértices, 50 mil faces e 45 MB por JSON. Para produção, um formato binário comprimido será necessário.

## Verificação desta rodada · 6/12/2026

- Referência: a câmera inicial estava diante do personagem e escondia a capa. Depois de posicioná-la atrás, a capa ficou visível tanto em 1280×800 quanto em 390×844. Capturas feitas com Chromium e GPU por software (SwiftShader); aparência e desempenho em aparelho físico ainda pendentes.
- O navegador carregou 525 vértices na capa, sem erro de JavaScript. Arrasto e soltura foram confirmados com mouse e eventos de toque. Pausa, vento em 75%, reinício e restauração da cena passaram.
- Um `rollout.npz` sintético de 3 quadros e 4 vértices foi convertido pelo script e aberto no navegador. Um GLB sintético com 1 animação também foi importado. Esses fixtures verificam o formato e a importação; falta testar com um arquivo Mixamo real e uma simulação NeDO real.
- Falha encontrada: importar GLB após abrir cache deixava a malha do cache na cena. A troca agora libera a geometria e o material do cache. Próximo teste: sincronização da capa com ossos de ombro de um Mixamo real e custo da simulação em celular físico.

### Rodada seguinte · importação de animação separada

- Referência: após abrir o mesmo GLB sintético nos perfis 1280×800 e 390×844, não existia controle para importar uma segunda animação (`#animacao`: 0 em ambos).
- Mudança: segundo seletor FBX/GLB que lê o primeiro clip, valida se alguma trilha encontra seu nó no personagem carregado e troca a ação do mixer sem descartar a malha ou a capa. Um arquivo incompatível mantém a animação anterior.
- Parâmetros de teste: Chromium com SwiftShader; mesmo GLB sintético com uma trilha de translação usado como modelo e como animação. Próximo teste: animação FBX Mixamo real com esqueleto equivalente, mais interação com toque em aparelho físico.
- Resultado: a animação foi aplicada nos dois perfis sem erro de JavaScript. Importá-la antes do personagem mostrou uma instrução clara; um GLB sintético com nó incompatível foi recusado e o personagem continuou na cena. No perfil móvel, o toque ainda conseguiu agarrar a capa. Não houve medição de GPU física nesta rodada.

### Rodada seguinte · retorno da câmera após cache NeDO

- Referência: com o mesmo GLB sintético e um cache NeDO sintético transladado 100 unidades em X, a sequência **modelo → cache → modelo** deixava a câmera no cache. No recorte da cena, os pixels coral da capa caíram de 45.471 para 0 em 1280×800 e de 14.935 para 0 em 390×844.
- Mudança: a importação de personagem restaura o alvo e a posição da câmera usados no modo de tecido ao vivo. O botão **Cena padrão** usa a mesma função para evitar divergência.
- Repetição: mesmos arquivos, viewport e navegador Chromium com SwiftShader. Antes/depois da sequência, os pixels coral ficaram em 44.984/44.689 no desktop e 14.974/15.067 no perfil móvel; nenhum erro de JavaScript. A diferença pequena é causada pelo movimento da capa durante a captura.
- Limitação e próximo teste: ainda falta conferir o enquadramento de FBX Mixamo real com alturas e orientações diversas, bem como o desempenho em GPU de celular físico. O cache NeDO continua sendo apenas reproduzido no navegador.

### Rodada seguinte · cache visível com pausa

- Referência: com reprodução pausada antes de abrir o mesmo cache sintético NeDO (3 quadros, 4 vértices), a geometria iniciava em zero. No recorte da cena, havia 0 pixels claros tanto em 1280×800 quanto em 390×844; após **Continuar**, apareceram 73.454 e 22.958 pixels, respectivamente.
- Mudança: `showCache(0)` agora preenche o primeiro quadro ao carregar e ao pressionar **Reiniciar**, mesmo com a reprodução pausada. O solucionador ao vivo continua separado da reprodução dos quadros NeDO.
- Repetição: mesmo arquivo, viewports e Chromium com SwiftShader. O cache pausado apresentou 59.577 pixels claros no desktop e 22.958 no perfil móvel, sem erros de JavaScript. Em um cache sintético de 100 quadros, o quadro posterior deslocado ficou invisível (0 pixels) e **Reiniciar** restaurou o primeiro quadro (59.577/22.958 pixels), ainda pausado.
- Próximo teste: abrir e reiniciar uma saída real de `infer.py` convertida, com muitas faces, e medir memória/tempo de carregamento em aparelho físico. A execução neural NeDO requer CUDA fora do navegador.

### Rodada de 7/12/2026 · custo da física local

- Referência: quando um quadro atrasado exigia três passos de física, `simulate()` recalculava as normais e a esfera de limites três vezes. Só o último estado era desenhado. O cache NeDO não usa esse solucionador.
- Mudança: depois dos passos acumulados, `finalizeCloth()` atualiza posição, normais e limites uma vez por quadro. O reset continua atualizando a geometria imediatamente.
- Repetição controlada: três passos de 1/60 s, tempos de entrada 0, 1/60 e 2/60, mesma capa padrão de 525 vértices, Chromium com SwiftShader, viewports 1280×800 e 390×844. Em ambos os perfis, as chamadas para normais/limites caíram de **3/3 para 1/1**. Nove componentes de posição e nove de normal amostrados ficaram idênticos a seis casas decimais; não houve erro de JavaScript. Os tempos de uma execução isolada oscilaram e não sustentam uma conclusão de FPS.
- Limitação: a economia ocorre quando há mais de um passo de física no mesmo quadro; o custo de renderização e GPU não muda. Próximo teste: medir p50/p95 em celular físico com personagem Mixamo real e verificar o arrasto enquanto o esqueleto se move. O modo NeDO permanece reprodução de quadros pré-calculados.
