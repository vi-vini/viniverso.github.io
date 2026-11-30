## Páginas 45‑59: resumo
- **Construção da hierarquia** – Inicia‑se criando **clusters** folha com exatamente **128 triângulos** cada.  
- **Operação de build (repetida enquanto NumClusters > 1)**:  
  1. **Group** clusters que compartilham a maior quantidade de bordas (máximo de arestas comuns).  
  2. **Merge** todos os triângulos do grupo numa lista única.  
  3. **Simplify** a lista reduzindo‑a para **50 %** do número de triângulos (algoritmo de colapso de arestas com QEM).  
  4. **Split** a lista simplificada novamente em clusters de **128 triângulos**.  
- O **split** é idêntico ao processo de criação dos clusters folha.  
- O resultado é uma **DAG** (grafo acíclico dirigido) e não uma árvore: cada cluster pode ter múltiplos pais e filhos, evitando “arestas travadas” que causariam fissuras entre LODs.  
- **Escolha dos grupos** – usa **graph partitioning** (partição de grafo) para minimizar o **edge‑cut** (custo de arestas cortadas), ou seja, reduzir o número de **boundary edges** (arestas de fronteira) que ficam “locked”.  
- A partição de grafo considera:  
  - nós = clusters,  
  - arestas = adjacência de triângulos,  
  - peso da aresta = número de arestas de triângulo compartilhadas,  
  - arestas adicionais para clusters espacialmente próximos (evita “islands”).  
- Algoritmo de partição usado: **METIS**.  
- **Construção dos clusters folha** – problema multi‑objetivo (extent da bounding box, eficiência de culling, limite de triângulos ≤ 128, limite de vértices por shader, número mínimo de bordas). Optou‑se por otimizar **número de boundary edges** e **triângulos por cluster**, novamente via partição de grafo (dual da malha).  
- **Simplificação** – colapso de arestas guiado por **Quadric Error Metric (QEM)**, calcula erro posicional e de atributos (normais, UV, cores) com pesos heurísticos.  
- **Métrica de erro** – quadrics integrados sobre a área, escala‑independente; o erro estimado é projetado em **pixels** na tela para escolher o **LOD** adequado.  
- **Observações sobre atributos** – mistura heurística de erro de posição e atributos; tentativa de tornar a métrica **scale‑invariant** usando área média por triângulo como normalização.

---

## Algoritmos e números
| Etapa | Descrição | Valores / limites citados |
|-------|-----------|---------------------------|
| **Cluster folha** | Agrupar triângulos em blocos fixos | **128 triângulos** por cluster (tamanho granulado) |
| **Build loop** | Repetir enquanto > 1 cluster | – |
| **Group** | Selecionar N clusters com maior número de bordas compartilhadas (minimiza edge‑cut) | N varia; o algoritmo de partição (METIS) determina grupos |
| **Merge** | Unir triângulos dos clusters do grupo numa lista única | – |
| **Simplify** | Reduzir triângulos para 50 % do original | Redução **½** (ex.: 256 → 128) |
| **Split** | Re‑dividir lista simplificada em novos clusters de 128 triângulos | Mesmo tamanho granulado (128) |
| **Graph partitioning** | Minimizar soma dos pesos das arestas cortadas | Peso = número de arestas de triângulo compartilhadas; uso de **METIS** |
| **Simplificação (QEM)** | Colapso de arestas, escolha da aresta de menor erro | Erro calculado por quadrics, inclui atributos com pesos heurísticos |
| **Métrica de erro** | Quadrics integrados → projeção em pixels | Normalização por área média de triângulo; escala‑independente |

---

## Aplicável ao nosso motor Three.js
### O que dá para usar no navegador
- **Clusterização fixa (128 triângulos)**: podemos pré‑processar os meshes offline (Node.js ou ferramenta de build) e gerar buffers de clusters que o shader do Three.js lerá.  
- **DAG de LODs**: armazenar os índices dos pais/filhos em texturas ou buffers estruturados; o shader pode escolher o nível de detalhe com base na distância ou em um **HZB** (Hierarchical Z‑Buffer) implementado via render‑to‑texture.  
- **Simplificação QEM offline**: usar bibliotecas existentes (ex.: `meshoptimizer`, `simplify-js`) para gerar os diferentes níveis de detalhe; o erro estimado pode ser armazenado como atributo por cluster para seleção de LOD no GPU.  
- **Partição de grafo (METIS) offline**: rodar durante a etapa de build; o resultado (agrupamento de clusters) é apenas dados estáticos que o runtime consome.  
- **Visibility buffer / HZB**: pode‑se reproduzir a ideia usando um **depth‑prepass** em WebGPU ou WebGL2 e ler o buffer de profundidade em shaders para fazer *culling* de clusters inteiros.  

### O que **NÃO** dá e por quê
- **Partição de grafo em tempo real**: METIS e algoritmos de graph‑partitioning são pesados e não são suportados nativamente em JavaScript/Browser; fazer isso on‑the‑fly causaria gargalos de CPU e uso excessivo de memória.  
- **Construção dinâmica de DAG**: a estrutura de Nanite depende de múltiplas passes de merge/simplify/split que exigem acesso a buffers de triângulos e a um simplificador QEM de alta performance – algo impraticável em tempo real no celular.  
- **Manipulação de atributos avançados (normais, UV, cores) com pesos heurísticos**: a mistura de erros de atributos ainda é heurística proprietária; replicar fielmente requer código C++ intensivo e precisão de ponto que pode ser limitado em WebGL2 (precision mediump).  
- **Uso de HZB completo**: embora seja possível fazer um MIP‑map de profundidade, a leitura de múltiplos níveis de MIP dentro de um shader WebGL2 é restrita; WebGPU oferece mais flexibilidade, mas ainda carece de suporte amplo em dispositivos móveis antigos.  
- **Limites de vértices por shader (primitive shader limit)**: o pipeline de Nanite assume limites de hardware de consoles de última geração; em WebGL2 o número máximo de vértices por draw call pode ser menor, exigindo mais *draw calls* e reduzindo a eficiência.  

Em resumo, a **pipeline de build** (clusterização, partição de grafo, simplificação QEM) pode ser executada offline e os resultados consumidos pelo motor Three.js. Já as partes que dependem de **processamento intensivo em tempo real** (graph partitioning dinâmico, reconstrução de DAG, HZB avançado) são inviáveis no navegador móvel e precisam ser substituídas por técnicas mais simples de *culling* e LOD baseadas em distância ou em mapas de profundidade precomputados.