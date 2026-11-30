## Páginas 127‑139: resumo
1. **Streaming de páginas** – durante a travessia de culling são emitidas *requests* de páginas (intervalos de páginas) com prioridade baseada no **LOD error**; inclui vista principal e sombras (sob prioridade).  
2. **Atualização de prioridades** – mesmo páginas já residentes têm suas prioridades re‑avaliadas a cada frame.  
3. **Pipeline assíncrono** – o CPU lê de volta as requests, adiciona dependências faltantes ao **DAG**, emite I/O para as páginas de maior prioridade e ejetua páginas de baixa prioridade.  
4. **Instalação na GPU** – quando a I/O termina, os dados são carregados na GPU, ponteiros internos são corrigidos (grupos divididos, clusters‑folha) e clusters são marcados/desmarcados como folhas.  
5. **Representação em memória vs. disco** – duas formas compactas da mesma geometria:  
   - *Memory representation*: decodificação quase instantânea, acesso aleatório a partir do **visibility buffer**, quantização e *bit‑packing*.  
   - *Disk representation*: transcodificação para a forma de memória, tolera custo de decodificação maior, comprimida por LZ de byte.  
6. **Quantização de vértices** – quantização global seguida de armazenamento local em coordenadas relativas ao min/max do cluster; cada cluster usa um **vertex format** customizado com o número mínimo de bits (`ceil(log2(range))`).  
7. **Leitura de bitstream** – o GPU possui um leitor de bitstream que usa um limite superior de bits conhecido em tempo de compilação; o buffer só é recarregado quando a soma desses limites ultrapassa o tamanho restante.  
8. **Evitar fissuras** – posições são quantizadas em uma grade global (passo de potência de 2 centrado na origem do objeto) para garantir que objetos vizinhos compartilhem o mesmo grid e não gerem fissuras.  
9. **Compactação de triângulos e atributos** – triângulos armazenados como índice base + dois *offsets* de 5 bits (≈ 17 bits/triângulo); UVs codificados excluindo o maior intervalo; normais em coordenadas octaédricas; tangentes implícitas (0 bits), derivadas dos gradientes UV.  
10. **Tabelas de material** – cada cluster tem uma tabela que indica intervalos de triângulos por material; codificação “fast path” usa 3 intervalos em 32 bits, “slow path” aponta para memória extra (até 64 materiais).  
11. **Compressão LZ + transformações** – o formato de disco é otimizado para compressão LZ (hardware quando disponível). Estratégias incluem:  
    - *Byte‑padding* para alinhar bits e melhorar matches;  
    - *Reordenação* por tipo de dado;  
    - *Favoritismo de valores pequenos* para estatísticas de entropia mais enviesadas.  
12. **Transcodificação na GPU** – após descompressão LZ, o GPU realiza transformações paralelas (≈ 50 GB/s no PS5) e pode referenciar páginas‑pai sem cópia CPU, preparando a *memory representation*.

---

## Algoritmos e números
- **Request generation (culling traversal)**
  1. Para cada cluster visitado, calcular LOD error → prioridade.  
  2. Emitir request = intervalo de páginas + prioridade.  
  3. Incluir requests para sombras (prioridade menor).  

- **CPU side processing**
  1. Ler requests de forma assíncrona.  
  2. Inserir dependências ausentes no **DAG**.  
  3. Ordenar requests por prioridade total.  
  4. Emitir I/O para as páginas de maior prioridade.  
  5. Evictar páginas com prioridade baixa para liberar memória.  

- **GPU side installation**
  1. Copiar dados da página para memória GPU.  
  2. Atualizar ponteiros de grupos/páginas (incluindo split groups).  
  3. Marcar/desmarcar clusters como folhas.  

- **Formato de triângulo**
  - Índice base codificado em ~7 bits (dependendo do tamanho do cluster).  
  - Dois *offsets* positivos de 5 bits cada.  
  - Total típico ≈ 17 bits/triângulo.  

- **Quantização de vértices**
  - Bits por componente = `ceil(log2(range))` onde *range* = max‑min local.  
  - Não há alinhamento a bytes; fluxo de bits é contíguo.  

- **Compressão LZ**
  - Dados alinhados a byte podem aumentar o tamanho bruto, mas reduzem o tamanho comprimido.  
  - Estratégia de reordenação por tipo de dado e favorecimento de valores pequenos.

---

## Aplicável ao nosso motor Three.js
### O que pode ser usado no navegador
| Conceito | Como adaptar |
|----------|--------------|
| **Streaming de páginas com prioridade** | Implementar um scheduler em JavaScript que gera “requests” durante frustum culling (usando **HZB** ou frustum tests) e prioriza por **LOD error**. |
| **Formato de memória bit‑packed** | Utilizar `ArrayBuffer`/`Uint8Array` e ler bits via *bit‑reader* escrito em WGSL (WebGPU) ou em GLSL (WebGL2) para decodificar vértices on‑the‑fly. |
| **Quantização local por cluster** | Aplicar quantização offline (no pipeline de assets) e armazenar metadados de min/max por cluster; no runtime, usar esses metadados para reconstruir posições. |
| **Triângulos compactados (base + 2 offsets)** | Codificar índices dessa forma nos buffers enviados ao GPU; o shader pode reconstruir os índices a partir do base e dos offsets. |
| **Normal octaédrica** | Converter normais para octahedral offline e decodificar no shader (algoritmo simples em WGSL). |
| **Tangente implícita** | Derivar tangente a partir dos gradientes UV no shader – já suportado por WebGPU. |
| **Tabela de material por cluster** | Armazenar ranges de triângulos por material em um `Uint32Array`; usar lookup no shader para escolher material. |
| **Transcodificação na GPU** | Executar um *compute pass* em WebGPU que lê o bloco LZ‑descompactado (via `GPUBuffer`) e aplica as transformações de quantização/bit‑packing. |

### O que NÃO pode ser usado (ou tem limitações)
- **Hardware LZ decompression** – consoles/PC com DirectStorage oferecem decompressão automática; navegadores ainda dependem de software (WebAssembly) ou de APIs de descompressão CPU, o que pode ser mais lento.  
- **Acesso aleatório direto ao *visibility buffer*** – em WebGL2 não há buffers de leitura aleatória de alta performance; seria necessário um *read‑back* ou um buffer de textura que pode ser caro.  
- **Transcodificação de 50 GB/s** – a taxa de memória e compute dos dispositivos móveis é muito inferior; a transcodificação pode precisar ser reduzida ou feita em lotes menores.  
- **Dependências de DAG dinâmico** – manter um grafo de dependências completo no JavaScript pode gerar overhead; pode ser simplificado para uma lista de prioridades por cluster.  
- **Byte‑padding para melhorar LZ** – ao usar software LZ (p.ex. pako) o ganho pode ser menor e o custo de padding pode não compensar em memória limitada de dispositivos móveis.  
- **Clusterização profunda** – a construção de hierarquias de clusters (DAG) complexas pode ser inviável no cliente; recomenda‑se pré‑processar offline e enviar apenas níveis de LOD já preparados.  

Em resumo, as ideias centrais de *streaming prioritizado*, *compactação bit‑packed*, *quantização por cluster* e *tangente implícita* são viáveis em Three.js/WebGPU (e, com adaptações, em WebGL2). As partes que dependem de hardware específico (LZ hardware, altas taxas de transcodificação) precisarão de soluções baseadas em CPU ou de simplificações para manter a performance em navegadores móveis.