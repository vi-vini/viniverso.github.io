---
name: viniverso-estudar-experimentos
description: Investigue vídeos, demos e bibliotecas de Three.js para o Viniverso. Use para identificar o que cada referência ensina, verificar código, licença e compatibilidade e transformar a técnica em um teste de mecânica ou efeito visual para o jogo.
---

# Estudar experimentos de Three.js

1. Abra [o catálogo de vídeos](references/videos.md) quando o pedido se referir à seleção original. Registre, por link, o título, o canal e a técnica demonstrada com um trecho ou capítulo quando disponível. Leia a descrição expandida para identificar o repositório, o pacote, a demo ou o asset fornecido.
2. Confira a técnica e o recurso pela fonte primária. Separe o que o vídeo ensina, o que o autor disponibiliza e a adaptação proposta. Diferencie tutorial, pacote, trecho de código e asset. Um link público confirma disponibilidade de acesso. Para reutilizar código ou assets, verifique as licenças correspondentes e registre a atribuição exigida.
3. Registre versão ou commit, dependências, versão de Three.js, backend gráfico e restrições de dispositivos. Confira o import map da rota e a documentação da biblioteca. Se dois recursos exigirem versões diferentes de Three.js, mantenha a primeira prova em uma rota isolada e avalie a unificação depois.
4. Compare com o código das branches e confirme o ponto de entrada. Nomeie o estudo pela técnica e pelo uso no jogo, como “Enxame VAT que reage à aproximação”. Descreva a ação do jogador, o retorno visual, a alternativa compatível e a maneira de saber se funcionou.
5. Preencha uma ficha por estudo. Marque campos indisponíveis como pendentes e descreva qual evidência falta. Quando só houver evidência no repositório, registre o estudo como proposta interna, independente dos vídeos. Prossiga com os estudos que já têm fonte ou código verificado.

## Ficha de estudo

- Nome, fonte e trecho ou capítulo.
- Técnica ensinada e recurso fornecido, com link, versão, licença e atribuição.
- Rota, branch, revisão e trecho de código candidato no Viniverso.
- Ação do jogador, resposta esperada, alternativa compatível e forma de desligar.
- Menor protótipo útil, comparação de referência e critério para avançar.
- Pendências de evidência e compatibilidade.

Use a ficha com `$viniverso-iterar-experimentos` para implementar e medir a próxima rodada.
