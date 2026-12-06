# Laboratório de tecido e animação

Rota experimental: `/laboratorio-tecido/` nesta branch. Não modifica a rota do jogo ou a página principal.

## Uso

- Arraste a capa com mouse ou toque; arraste o fundo para girar a câmera.
- **Importar FBX / GLB** aceita um personagem com animação Mixamo embutida. Se encontrar os ossos dos ombros, a capa acompanha os pontos de fixação. Sem esses ossos, fica na posição padrão. Texturas externas de FBX não são carregadas a partir de um arquivo isolado.
- **Abrir simulação NeDO** aceita o JSON gerado pelo conversor abaixo e reproduz os vértices simulados. Essa reprodução é uma cena separada: uma animação Mixamo arbitrária não corresponde automaticamente a uma simulação NeDO pré-calculada.
- Pause, ajuste o vento e reinicie. **Cena padrão** descarta os imports da memória.

## NeDO

O [Neural Deformable Optimizer](https://github.com/zhojyu/nedo) é de Jingyu Zhou, Chenyang Zhou, Junjie Cao, Miles Macklin e Anka He Chen, sob Apache-2.0. O código original usa Python, PyTorch, Warp e NVIDIA CUDA 12. `infer.py` grava `rollout.npz` com `positions`, `faces` e `times`. O navegador apenas reproduz esses quadros; a simulação interativa ao vivo desta bancada é um solucionador próprio de partículas e restrições, não o modelo neural NeDO. Nenhum código ou asset do projeto foi copiado.

Depois de executar o NeDO no ambiente CUDA indicado no repositório original:

```bash
python laboratorio-tecido/export_nedo.py outputs/ballet/rollout.npz ballet.nedo.json --stride 3
```

Use `--stride` para limitar quadros e `--scale` se o asset original não estiver em metros. O conversor exige NumPy e lê o arquivo sem `pickle`. Limites do visualizador: 900 quadros, 25 mil vértices, 50 mil faces e 45 MB por JSON. Para produção, um formato binário comprimido será necessário.

## Verificação desta rodada

Teste manual recomendado: cena padrão, arrasto do tecido, vento, pausa, reset, importação FBX/GLB Mixamo e importação de um `rollout.npz` convertido. Conferir desktop e toque. A simulação NeDO completa depende de CUDA e de um modelo Mixamo/caches fornecidos para validar o resultado final em personagem real.
