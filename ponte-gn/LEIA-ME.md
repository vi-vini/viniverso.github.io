# Ponte Viniverso: Geometry Nodes ao vivo no three.js

Protótipo da ponte Blender → three.js, inspirada no MeshSync da Unity.
Um add-on em Python manda a cena avaliada (com as instâncias do Geometry Nodes)
para uma página three.js por WebSocket local. Os controles do modificador
aparecem na página e mudam o modelo no Blender.

Testado com o Blender 5.2.6 LTS (sem interface). Funciona do 4.2 em diante.

## Instalar (uma vez)

1. Baixe `viniverso_ponte-0.1.0.zip` desta pasta.
2. No Blender: **Edit > Preferences > Get Extensions**, setinha no canto de cima à direita,
   **Install from Disk…**, escolha o zip.
3. Para conferir a versão do Blender: **Help > About Blender** (ou a tela de abertura).

## Testar

1. Abra `cena-teste/cena-teste.blend`
   (ou, num arquivo vazio, rode `cena-teste/criar_cena_teste.py` na aba Scripting).
2. Na Vista 3D, tecla **N**, aba **Ponte**, botão **Iniciar ponte**.
3. Botão **Abrir a página** (ou digite `http://localhost:8765` no navegador do mesmo PC).
4. Mude a **Densidade** no modificador "Espalhar" do objeto Chao: as pedras mudam na página.
5. Na página, o botão **…** abre os mesmos controles (Densidade, Escala, Semente, Mostrar chão).
   Mexer neles muda o Blender.
6. Para o site: **Exportar .glb para o site** grava o arquivo com as instâncias como
   `EXT_mesh_gpu_instancing`. O `GLTFLoader` do three.js abre como `InstancedMesh`.

A página baixa o three.js 0.170 do jsDelivr, então o PC precisa de internet.
O servidor só escuta em 127.0.0.1: nada fica aberto para a rede.

## Como funciona

- `addon/viniverso_ponte/__init__.py`: painel, handler `depsgraph_update_post` e timer que manda
  as mudanças (espera 60 ms sem mexer, no máximo 200 ms enquanto arrasta).
- `addon/viniverso_ponte/cena.py`: lê a malha avaliada (`to_mesh`, `foreach_get`) e
  `depsgraph.object_instances`, agrupa instâncias por peça e monta as mensagens binárias.
  A malha da peça instanciada só vai de novo quando muda.
- `addon/viniverso_ponte/servidor.py`: WebSocket mínimo só com a biblioteca padrão; também entrega a página.
- `addon/viniverso_ponte/pagina/`: `index.html` (cena, câmera, controles) e `ponte-cliente.js`
  (monta `BufferGeometry` e `InstancedMesh` a partir das mensagens; gira -90° em X porque o Blender usa Z para cima).
- `testes/teste_ponte.py`: abre a cena, conecta como se fosse a página, muda a Densidade e confere tudo.

## Limites deste protótipo

- Material: só cor base, rugosidade e metal do Principled BSDF. Sem texturas ainda.
- Só malhas. Curvas, pontos soltos, volumes e luzes instanciadas não vão.
- Se a árvore de nós usar **Realize Instances**, tudo chega como uma malha grande, mais lenta de mandar.
- A câmera da página só se enquadra sozinha uma vez (de frente, ocupando ~90% da tela;
  cena achatada ganha 30° de altura). Depois, só pelo botão **Enquadrar**.
