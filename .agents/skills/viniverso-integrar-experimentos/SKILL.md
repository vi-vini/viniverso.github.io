---
name: viniverso-integrar-experimentos
description: Combine mecânicas e efeitos de experimentos Three.js já medidos no Viniverso. Use para escolher a base, integrar protótipos selecionados em etapas, resolver conflitos de renderização e input e verificar a experiência combinada antes de propor merge.
---

# Integrar experimentos do Viniverso

1. Escolha a rota de destino e liste as branches de origem com commits, dependências, licenças e evidências da execução isolada. Confira quais mudanças já estão no destino. Se faltar evidência para uma combinação, use `$viniverso-iterar-experimentos` na parte que precisa ser testada.
2. Defina uma sequência curta que represente a experiência combinada. Exemplo no Metaverso V: caminhar até uma zona, provocar uma reação no enxame, aproximar-se do campo, ver seu pulso e voltar pela mesma rota. Registre o estado inicial e os sinais que o jogador espera receber.
3. Abra uma branch de integração a partir do destino confirmado. Reaproveite os módulos ou commits relevantes conforme a compatibilidade e as regras do repo. Integre em incrementos testáveis, primeiro os controles e a regra de jogo, depois a resposta visual e o ajuste de desempenho.
4. Use um renderer, uma câmera de jogo e um loop de atualização por contexto de renderização, seguindo os pontos de extensão existentes. Unifique a versão do Three.js e os loaders quando os módulos precisarem compartilhar objetos da cena. Em caso de incompatibilidade, preserve a rota isolada até validar a atualização com a cena real. Evite duplicar controles, colisão, permissão de sensores ou downloads de assets.
5. Compare no mesmo cenário a referência, cada efeito sozinho e a combinação. Teste a sequência completa, toque e teclado quando aplicáveis, troca de cena, retorno, desativação e ausência de recursos opcionais. Verifique se efeitos disputam input ou profundidade e se o custo combinado continua aceitável nos perfis do jogo.
6. Registre commits, rota, testes, comparativo, decisões, limitações e modo de desligar ou reverter cada integração. Separe as medições feitas em aparelho das que ainda faltam. O trabalho de unificação termina com a branch validada para revisão, conforme as regras de PR do destino. Faça merge somente quando isso fizer parte do pedido e for permitido pelo repositório.
