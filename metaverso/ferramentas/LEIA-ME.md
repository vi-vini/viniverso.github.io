# Ferramentas do Metaverso V

Mexem na build da Unity sem abrir a Unity. Precisam de Python com UnityPy, Pillow e ffmpeg, e de Node com Playwright.

- `gerar.py pc|celular`: gera os dados do site a partir da `BuildGORN.data` original (sem as partes).
  - Os dois perfis jogam sozinhos: o modo offline do Photon fica ligado e o teleporte da cena de VR, desligado.
  - O perfil `celular` também converte as texturas para ASTC, comprime os sons, deixa a névoa mais densa, encurta as distâncias de desenho, baixa a câmera dos personagens para 640×360 e guarda metade dos quadros das 4 esculturas pesadas.
  - As opções mudam isso: `--lado-max`, `--blend`, `--render`, `--nevoa` e `--distancia`.
- `medir.mjs`: joga a página do começo ao fim num Chromium sem tela e mede:
  - a memória por fase;
  - o tempo até a galeria;
  - se o personagem entrou;
  - os sons decodificados;
  - os quadros por segundo.
- `loop.py`: é o loop de aperfeiçoamento. Cada volta gera uma versão com outros parâmetros, mede e grava o resultado em `historico.json`; no fim, mostra o ranking.
- `webdata.py`: lê e escreve o contêiner `UnityWebData1.0` (o `.data`).

Depois de gerar, divida em partes de 24 MB e atualize `partes` e `total` em `abertura/base.js`:

    split -b 25165824 --numeric-suffixes=1 -a 1 BuildGORN-celular.data BuildGORN-celular.data.part

O que as três primeiras voltas mostraram:
- As texturas menores e o terço dos quadros mudaram pouco a memória do Unity.
- Os blend shapes completos custam uns 40 MB de memória e 40 MB de download.

Os próximos ganhos estão nas malhas e no terreno, ou numa limpeza feita na Unity (lista em `metaverso-v-limpeza-da-build` no projeto).
