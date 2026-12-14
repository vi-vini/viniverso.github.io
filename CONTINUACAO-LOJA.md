# Viniverso — atualização da loja (24/11/2026)

- Base: exportação ZIP do artefato original do Claude, preservando o catálogo e os recursos existentes.
- Produto individual Clara Camarão (`clara-print` / `clara-camarao`) adicionado. Preço sob consulta, sem inventar valor.
- Modelo web: 314.260 triângulos, derivado dos 10 STL do arquivo `clara-camarao-v2.zip` no Drive. Material uniforme PLA vermelho acetinado #A60935, metalness 0, roughness 0.32; clearcoat 0.15 no visualizador.
- Ajuste de montagem virtual: translação do conjunto superior de -3, -19, -11 mm em X/Y/Z do GLB para fechar o vão entre tronco e saia. Conferir encaixe/articulação visualmente em vários ângulos antes da publicação definitiva. STLs originais não foram modificados.
- Galeria: foto real fornecida pelo artista e três vistas renderizadas da malha, identificadas como digitais. Visualizador e imersivo reutilizam rotas existentes. Ray tracing opcional; Clara ainda não possui mapas baked próprios.
- URL dos QR codes atualizada para GitHub Pages. Link para o jogo existente na raiz.
- Publicação: extrair o ZIP na raiz do repositório, substituir somente index.html e adicionar img/, modelos/, video/ e este registro. Não apagar nem alterar quatro-momentos/ ou .nojekyll. O GLB web é público se publicado no GitHub; o ZIP STL original não deve ser enviado.

## Animação de montagem de Clara Camarão
- Reutiliza o sistema `montPrepara` / `montPose` do Leviathan, com os dez nomes de malhas do GLB, montagem sequencial a partir do pé/base, encaixes, saia, tronco e braços.
- Duração de 6,55 s (passo de 0,60 s; duração de cada peça de 1,15 s). Botões existentes Montar e Ver peças habilitados; animação automática respeita redução de movimento.
- Deslocamentos menores para Clara, para manter a composição mais próxima do enquadramento. O Leviathan conserva seus parâmetros anteriores.
- Nenhuma alteração no jogo. Revisar animação e alinhamento dos encaixes em navegador real antes de publicar.

## Lich, máscara de cosplay (12/12/2026)
- Item `lich` na nova aba Cosplay, com 5 fotos do post de @arthurpaulocavalcante (a das peças sendo pintadas foi cortada para não mostrar ninguém).
- Modelo web feito dos STL de F:\lich (crânio, mandíbula, chifre, chifre quebrado, coroa, prendedor, colar, caracol): `modelos/lich.glb` com 1,07 milhão de triângulos (5,8 MB) e `modelos/lich-leve.glb` com 320 mil (1,8 MB), meshopt. Os STL não vão para o repositório.
- Sem UV: a pintura é por vértice, tirada da forma e das fotos: osso branco com linhas cinza-azuladas, órbitas e nariz pretos, dentes creme, gengiva vermelha escorrendo, chifres laranja com anéis claros, coroa dourada, gemas vermelhas no colar, interior em PLA cru (a topologia interna).
- Chifres, coroa, prendedor, colar e caracol ficam no grupo `aderecos` (botão "Ocultar adereços").
- `modelos/lich-efeitos.js`: LEDs verdes nos furos das órbitas (núcleo, halo e luz própria, que acendem mais quando ele fala); mandíbula girando entre os côndilos (botões "Falar" e "Falar no microfone": o volume da voz abre a boca, como o queixo de quem veste); "Raio-X" deixa crânio e adereços transparentes e mostra a mandíbula inteira por dentro. No imersivo ele fala sozinho de vez em quando.
- Falta: os braços/mãos de osso (pasta braco-direito e braco-esquerdo no Drive). Os do lado esquerdo têm o mesmo tamanho dos do direito, então dá para usar só os 5 STL de braco-direito e espelhar.
- (13/12/2026) Pintura no Lich: a mesma ferramenta do Leviathan (`pintura:true`). Para isso o modelo ganhou UV (xatlas, todas as peças num atlas só) e textura: a cor dos vértices assada num atlas de 4096 (2048 na versão leve) e um ORM (oclusão, rugosidade, metal); um material só para todas as peças, para a pintura ser um grupo só. UV em float (`gltfpack -vtf`): com UV quantizado o gltfpack põe KHR_texture_transform, e o pincel, que desenha no UV cru, sairia deslocado. A máscara de cavidade usa o canal de oclusão (não há mapa de normais). Sem o artefato, a pintura não fica salva (só os valores da máscara, no navegador), como no Leviathan.
