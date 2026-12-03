---
name: viniverso-iterar-experimentos
description: Aplique e aperfeiçoe experimentos de Three.js em branches do Viniverso. Use para converter uma ficha de estudo em um protótipo jogável, medir a linha de base, ajustar a mecânica ou o visual e decidir com evidências se o experimento merece integração.
---

# Iterar experimentos do Viniverso

Consulte [as frentes de estudo](references/frentes-de-estudo.md) para achar código, branches e testes candidatos. Parta de uma ficha de estudo existente ou use `$viniverso-estudar-experimentos` quando o pedido começar por uma referência externa.

## Preparar uma rodada

1. Confirme o destino entre Metaverso V, Quatro Momentos e galeria. Resolva o commit atual da branch escolhida e leia as instruções aplicáveis naquela revisão. Se a base já contém o protótipo, faça o próximo incremento a partir dela. Se o experimento já entrou na base atual do jogo, use a implementação que chegou lá. Preserve o checkout em uso com uma worktree ou branch isolada.
2. Defina uma hipótese e um cenário reproduzível. Exemplo: “Ao chegar perto do enxame, ele se afasta e retorna suavemente, com a mesma quantidade de chamadas de desenho”. Declare a ação de teste, o que se espera ver, o custo a medir e o orçamento aplicável antes da mudança.
3. Rode a linha de base com a mesma cena, câmera, sequência de ações, perfil, resolução, backend e versão que serão usados no teste final. Quando a técnica depender de aleatoriedade, use uma semente reproduzível, se o projeto permitir. Guarde o comando e os resultados.

## Executar o ciclo

1. Implemente uma hipótese por rodada. Reaproveite a entrada, a câmera, o renderer e o loop de atualização do destino. Exponha o modo isolado por uma rota de laboratório ou por parâmetro de URL, conforme as instruções da branch. Preserve um caminho utilizável se o recurso opcional falhar.
2. Teste o modo de referência e o experimental. Percorra entrar na cena, ativar, interagir, sair, voltar e repetir. Confira controles por teclado e toque quando a mecânica usa ambos. Verifique console, carregamento de assets e liberação de recursos próprios ao desmontar. Se WebGPU for opcional, teste a volta para WebGL2.
3. Compare o resultado com a linha de base. Para renderização, selecione os indicadores pertinentes, como tempo de quadro em mediana e p95, draw calls, triângulos, bytes baixados, tempo de abertura e memória observável. Para interação, registre acionamento, retorno visual, colisão e facilidade de repetir a ação. Use uma captura equivalente para apontar mudanças visuais. Identifique navegador, aparelho e backend. Registre separadamente dados de GPU por software e dados colhidos em dispositivo real.
4. Se houver falha, identifique o provável gargalo, mude uma variável e rode novamente o mesmo cenário. Termine a rodada quando a hipótese passar, perder para a referência ou depender de algo que ainda não pode ser verificado. Prossiga para o próximo experimento quando ele fizer parte do pedido.

## Registrar a entrega

Anote branch e commits, rota e parâmetro, ação de teste, tabela antes/depois, mudança visual esperada, regressões, compatibilidade e próximo ajuste. Use o diário e a fila da branch quando existirem. Siga as regras daquela branch para PR e publicação. Encaminhe a `$viniverso-integrar-experimentos` os protótipos com evidência suficiente para testar em conjunto.
