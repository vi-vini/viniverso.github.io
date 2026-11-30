## Páginas 140‑153: resumo  

1. **Clusterização gera redundância** – ao dividir a malha em *clusters* independentes surgem vértices duplicados nas bordas compartilhadas e vértices que permanecem inalterados após simplificação.  
2. **Deduplicação via referências** – em vez de armazenar novamente esses vértices, o formato grava *referências* a vértices já presentes em páginas‑pai ou no próprio cluster. Cerca de **30 % dos vértices** de um cluster são codificados como referências.  
3. **Hierarquia de páginas (DAG)** – os clusters são organizados em um **DAG** (directed‑acyclic graph). Páginas‑pai são sempre carregadas antes de suas filhas; o *streamer* faz um *topology sort* para garantir essa ordem.  
4. **Codificação de topologia compacta** – as tri­ângulos são reorganizadas em *generalized triangle strips* (tristrips que permitem escolher “left” ou “right” a cada passo). Isso reduz a média para **≈ 5 bits/triângulo** (versus ≈ 17 bits/tri‑ângulo no formato de memória).  
5. **Reordenação por primeira utilização** – os vértices são ordenados pelo primeiro uso; o índice da primeira referência a um vértice pode ser omitido, pois é simplesmente o número de vértices já vistos.  
6. **Referências como deltas curtos** – referências a vértices já vistos são armazenadas como *deltas* de no máximo **5 bits** a partir do vértice de maior índice já visto.  
7. **Acesso aleatório constante** – a estrutura de *bitmasks* (flags “IsReset”, “IsLeft”, “IsRef”) combinada com *bitscan* e *popcount* permite decodificar qualquer triângulo em **O(1)**.  
8. **Compressão total** – no demo “Lumen in the Land of Nanite” (433 M triângulos de entrada) o formato de disco ocupa **4,61 GB**, ou **5,6 bytes/Nanite‑triangle** (≈ 11,4 bytes/triângulo de origem).  
9. **Limitações atuais** – o sistema foca em geometria rígida (> 90 % da cena). Não há suporte a materiais translucentes/mask, animações de esqueleto, nem a agregações muito finas (grama, folhas, cabelos).  
10. **Perspectivas futuras** – previsão de usar as páginas‑pai para *prediction* (não só correspondência exata), melhorar compressão, e estender a técnica a ray‑tracing, tesselação, foliage, animação, etc.  

---

## Algoritmos e números  

| Item | Descrição / Algoritmo | Valores citados |
|------|-----------------------|-----------------|
| **Clusterização** | Divisão da malha em grupos de ~128 triângulos (valor típico usado em Nanite). | 128 triângulos/cluster (implícito). |
| **Deduplicação** | Para cada vértice do cluster: se já existe em página‑pai → grava referência; caso contrário, grava vértice completo. | ~30 % dos vértices são referências. |
| **Topologia de strips** | 1. Reordena triângulos em *generalized strips*.<br>2. Gera bitmask com campos **IsReset**, **IsLeft**, **IsRef**.<br>3. Codifica referências como delta de 5 bits a partir do maior índice visto. | 5 bits/triângulo (disk) vs 17 bits/triângulo (memória). |
| **Acesso aleatório** | Decodifica triângulo i: <br>• Usa popcount/bit‑scan nos masks para localizar o i‑ésimo comando.<br>• Converte referências para o formato local do cluster. | O(1) por triângulo. |
| **Compressão geral (demo)** | Dados brutos: 25,90 GB (float pos/normal/uv + byte indices). <br>Memória compressa: 6,77 GB. <br>Formato de disco: 4,61 GB. | 5,6 bytes/Nanite‑triangle; 11,4 bytes/triângulo de origem. |
| **Hierarquia (DAG)** | Cada página tem ponteiros apenas para **mesma página** ou **página‑pai**. <br>Os pais são instalados antes dos filhos via *topology sort*. | 1 referência por vértice máximo. |
| **Limite de delta** | Delta máximo = 31 (5 bits) → garante que a diferença entre o vértice referenciado e o maior já visto nunca ultrapasse 31. | 5 bits/delta. |

---

## Aplicável ao nosso motor Three.js  

### O que dá para usar no navegador  

| Técnica | Como implementar em Three.js / WebGPU (fallback WebGL2) |
|---------|--------------------------------------------------------|
| **Clusterização e streaming** | Dividir modelos em *chunks* de ~128 triângulos, enviá‑los como buffers de vértices/índices via `GPUBuffer` (WebGPU) ou `BufferGeometry` (WebGL2). |
| **Referências a vértices de pais** | Criar um *lookup table* de vértices compartilhados entre chunks; ao decodificar um chunk, substituir índices por offsets na tabela global (pode ser feito em um *compute shader* ou em JavaScript antes de subir ao GPU). |
| **Generalized triangle strips + bitmask** | Gerar os bitmasks offline (no pre‑processamento) e enviá‑los como buffers de bits. No shader, usar `findMSB`/`popcount` (WebGPU) ou loops JavaScript → GPU para reconstruir os índices de triângulo. |
| **Acesso aleatório O(1)** | Utilizar *shader storage buffers* (WebGPU) ou *texture buffers* (WebGL2) para armazenar os masks; o vertex shader pode ler o triângulo i‑ésimo usando `bitCount` e `bitScanForward`. |
| **Compressão de vértices (half‑float)** | Armazenar posições, normais e UVs em **float16** (`Uint16Array` + `half` conversion) – suportado nativamente em WebGPU e via extensão `OES_vertex_half_float` no WebGL2. |
| **Hierarquia (DAG) de páginas** | Gerenciar a ordem de upload dos buffers no JavaScript: primeiro os pais, depois os filhos, garantindo que as referências estejam disponíveis. |

### O que **não** dá (ou tem forte limitação)  

| Limitação | Motivo |
|-----------|--------|
| **Predição avançada usando pais** | Requer lógica de decomposição de erro (LOD error) e *machine‑learning* que ainda não está disponível em tempo real no navegador. |
| **Decodificação em tempo real de topologia complexa** | O algoritmo de bitscan/popcount pode ser caro em shaders WebGL2 (não há intrínsecos eficientes); em WebGPU é viável, mas ainda pode ser um gargalo em dispositivos móveis. |
| **Suporte a materiais translucentes/masked** | A pipeline Nanite atual assume *OPAQUE* e usa *visibility buffer* interno; replicar isso exigiria um *deferred* custom que não é trivial em Three.js. |
| **Animação de vértices (skin, morph)** | A estrutura de referências pressupõe vértices estáticos; qualquer blend‑shape ou skinning exigiria a recomposição completa dos clusters a cada frame, inviável no browser. |
| **Agregações finas (grama, fios)** | O modelo de cluster + strips perde eficiência quando os clusters são muito pequenos e os strips curtos; a sobrecarga de referência supera o ganho de compressão. |
| **Compressão LZ (Kraken) no cliente** | O compressor usado (Kraken L5) não roda no navegador; precisaríamos pré‑compactar os assets e enviá‑los já comprimidos, limitando a capacidade de *streaming* dinâmico. |

**Resumo:**  
É possível portar boa parte da estratégia de Nanite – *clusters*, *referências a pais*, *generalized strips* e *bit‑mask* – para um motor baseado em Three.js/WebGPU, principalmente no pipeline de preparação (offline) e no gerenciamento de buffers. As partes que dependem de compressão avançada em tempo real, de materiais translucentes, ou de deformação de vértices ainda não são viáveis no ambiente web atual.