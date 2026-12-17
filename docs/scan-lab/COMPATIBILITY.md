# Compatibilidade e limites

| Recurso | Desktop atual | Celular |
|---|---|---|
| Site Viniverso existente | Three.js 0.170 com WebGLRenderer | Fluxos atuais do site; sem regressão testada nesta branch ainda |
| Captura por vídeo HTML | A testar na interface local | A testar com vídeos MOV/HEVC de iOS e MP4 de Android; codec depende do navegador |
| Brush WebGPU/WASM | GPU indisponível neste Linux Cloud. Demo upstream informa Chrome/Edge e requisitos de versão | N/A; limite de memória, subgroups e suporte WebGPU precisam de dispositivo físico |
| Visualização PLY/GLB | A testar no laboratório | A testar com orçamento de pontos, DPR e memória |
| Treino CUDA de referência | COLMAP/Nerfstudio/gsplat não instalados aqui | Fora do escopo do dispositivo móvel |

**Detecção obrigatória antes de treinar:** navigator.gpu, pedido de adapter/device, limites expostos, recursos necessários, resposta à perda do device e política de cancelamento. Ter navigator.gpu não prova desempenho suficiente. Safari/iOS devem ser testados separadamente.

O Spark atual (2.4.0 na inspeção) exige Three >=0.180; a main do Viniverso usa 0.170. Não inserir ambos na mesma árvore de módulos sem testar versão compatível. Uma aplicação ou viewport isolada pode ser usada na rota experimental. WebGL2 pode visualizar reconstruções prontas sem que o aparelho treine. Buffer compartilhado Brush-renderizador ainda não foi demonstrado.
