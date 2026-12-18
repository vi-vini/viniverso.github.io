# Referências do cajueiro (fase 0)

Material enviado em 17/12/2026. As fotos foram reduzidas para 1600 px no lado maior e salvas sem metadados (o iPhone grava a localização). Os números estão em [`medidas/medidas.json`](medidas/medidas.json).

## No repositório

| Arquivo | O que mostra | O que se tira dele |
| --- | --- | --- |
| `fotos/IMG_5932.jpg` | galhos grossos deitados quase no chão, atrás da cerca de madeira | galhos que correm pelo solo e voltam a subir, afinamento baixo, liquens |
| `fotos/IMG_5933.jpg` | a borda da copa no chão: camada de folhas secas que termina no caminho de areia | a serrapilheira acaba na projeção da copa; cor das folhas secas e da areia |
| `fotos/IMG_5934.jpg` | emaranhado de galhos e troncos sinuosos | tortuosidade (curvas em S, laços), nós salientes, casca cinza velha e casca jovem alaranjada |
| `fotos/IMG_5935.jpg` | troncos e galhos atrás do poste da cerca | os mesmos traços, com mais liquens |
| `fotos/IMG_5936.jpg`, `fotos/IMG_5937.jpg` | a copa vista de baixo | **~9% de céu** visível; folhas na camada externa, miolo de galhos finos em zigue-zague |
| `fotos/IMG_5938.jpg` | a copa por fora, ao sol | casca de folhas densa (~2% de céu no recorte), rosetas apontando para fora, restos de inflorescência no topo |
| `fotos/IMG_5939.jpg` | roseta de folhas, uma folha inteira de frente | **contorno da folha** (`medidas/folha-5939.json`): comprimento ÷ largura = 2,14, largura máxima a 65% da base |
| `fotos/IMG_5940.jpg` | ramo com folhas em espiral | entrenós curtos perto da ponta, pecíolo curto e grosso, folha nova avermelhada |
| `duna/IMG_6268_t*.jpg` | 4 quadros do vídeo: troncos que saem de uma duna | troncos enterrados pela areia, sem colo à mostra; casca ferrugem ao sol baixo |
| `medidas/folha-5939-contorno.jpg`, `-mascara.png` | a folha recortada | conferência do recorte |
| `medidas/paleta.png`, `paleta.json` | cores medidas por k-means | ponto de partida dos materiais (foto de celular, sem cartela de cor) |

## Usado só para estudo, fora do repositório

Ficaram fora por serem de terceiros:

- **4 imagens da web** de caju e castanha: uma tem marca-d'água de banco de imagens e outra mostra o amadurecimento do verde ao vermelho. Delas guardei só as **cores** do pedúnculo e da castanha e a forma do fruto.
- **A gravação de tela de um vídeo do YouTube** sobre o Cajueiro de Pirangi, com pessoas. Dela anotei três coisas:
  - a vista aérea, em que a copa forma um mosaico de cúpulas;
  - a placa do tronco principal, que fala da raiz pivotante;
  - os galhos em arco sobre a passarela.

## O que falta

- **Uma foto da árvore inteira**, de frente e de lado, tirada de fora da copa. Sem ela não há silhueta para comparar por IoU; por enquanto as metas são a abertura da copa vista de baixo, o contorno da folha, a paleta e a tortuosidade comparada a olho.
- **Uma escala nas fotos**, como uma régua ou uma mão perto da folha e do galho, para converter proporções em centímetros. Enquanto isso, os tamanhos vêm da literatura.
