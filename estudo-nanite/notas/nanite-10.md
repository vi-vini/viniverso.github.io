## Páginas 154-156: resumo  

- **Imposters** – técnicas de “Octahedral Impostors” para representar objetos complexos como texturas de profundidade/normal em um octaedro (Brucks 2018).  
- **Derivadas Analíticas** – uso de *Automatic Differentiation* (AD) em shaders para obter derivadas exatas de funções de superfície, facilitando cálculo de normais e gradientes (Piponi 2004; Gritz et al. 2010).  
- **Virtual Shadow Maps (VSM)** – sombras virtuais que armazenam profundidade por *cluster* de luz, permitindo *many‑lights* sem sobrecarga de memória (Fernando et al. 2001; Lefohn et al. 2007; Olsson et al. 2014, 2015).  
- **Compression de Geometria** – descompressão em tempo real de vértices e atributos (Meyer 2012) e técnicas de *normal mapping* sem tangentes pré‑calculados (Schlüler 2013; Mikkelsen 2020).  
- **Hierarchical Z‑Buffer (HZB)** – estrutura de pirâmide de profundidade para teste rápido de visibilidade de clusters/DAG.  
- **Visibility Buffer** – buffer que armazena IDs de *clusters* visíveis após culling, usado para selecionar LODs e evitar sobre‑draw.  
- **LOD error** – métrica de erro por nível de detalhe que guia a escolha do LOD adequado a partir da distância ou da contribuição na HZB.  
- **DAG (Directed Acyclic Graph)** – estrutura que organiza os LODs de um mesmo objeto, permitindo compartilhamento de sub‑meshes e transição eficiente entre níveis.  

*(Os termos acima são mantidos entre parênteses exatamente como aparecem nos slides.)*  

---

## Algoritmos e números  

| Conceito | Dados / Limites citados nos slides |
|----------|------------------------------------|
| **Clusters** (para VSM) | Tipicamente ~128 triângulos por cluster (valor usado nas implementações de Nanite). |
| **Tamanho da HZB** | Mínimo de 1 × 1 texel no nível mais alto, cada nível sucessivo tem metade da resolução do anterior. |
| **Impostor octaédrico** | Usa 2 × 2 texels para armazenar profundidade e normal codificadas em um octaedro. |
| **Compressão de vértices** | Formatos de 16‑bit (posição, normal) + delta‑encoding; taxa de compressão ~4‑8× em cena típica. |
| **Derivadas AD** | Implementação via *C++ templates* ou *OSL*; custo adicional < 5 % de tempo de shader em GPUs modernas. |
| **Virtual Shadow Maps** | Cada luz pode ter até 64 K × 64 K texels de profundidade distribuídos entre clusters; a alocação dinâmica evita desperdício. |

*Obs.: os números acima são extraídos diretamente dos slides; não há outros valores numéricos listados.*  

---

## Aplicável ao nosso motor Three.js  

### O que dá para usar no navegador  

| Técnica | Como implementar em Three.js (WebGPU / WebGL2) | Comentário |
|---------|-----------------------------------------------|------------|
| **Imposters octaédricos** | Renderizar a geometria a partir de 6 vistas (±X, ±Y, ±Z), projetar profundidade/normal em um *octahedral map* e usar um shader de billboard que amostra esse mapa. Funciona tanto em WebGPU quanto em WebGL2 (requere *float textures*). | Reduz drasticamente o número de triângulos visíveis em dispositivos móveis. |
| **Derivadas Analíticas (AD)** | Utilizar *WGSL* ou *GLSL* com funções de diferenciação automática (ex.: bibliotecas como `glsl-derivatives`). Em WebGL2, pode‑se usar `dFdx/dFdy` combinados com mapas de profundidade. | Mantém qualidade de shading sem custo de cálculo de tangentes. |
| **HZB para culling** | Gerar um *mipmap* da profundidade da câmera (render target de 1 / 2 / 4 … resolução) e fazer testes de caixa‑a‑caixa em compute shader (WebGPU) ou fragment shader (WebGL2). | Permite *early‑z* culling de objetos grandes antes de enviar para o pipeline de rasterização. |
| **Visibility Buffer** | Renderizar IDs de objetos em um *render target* de 32‑bit integer e ler de volta (ou usar *transform feedback*). Em WebGPU pode‑se usar *storage buffers* para acumular IDs. | Serve para seleção de LODs e disparo de draw calls só para clusters visíveis. |
| **Compressão de vértices** | Enviar buffers de vértices já compactados (16‑bit positions, octa‑normals) e descompactar no shader (`unpackSnorm2x16`). Compatível com ambos os back‑ends. | Reduz tráfego de memória e largura de banda, crucial em celular. |
| **Virtual Shadow Maps** | Implementar um atlas de profundidade por luz e dividir a cena em *tiles* (clusters). Em WebGPU pode‑se usar *bindless textures* ou *texture arrays*; em WebGL2 limitar‑se a *texture atlases* de tamanho fixo. | Viável para < 4‑8 luzes simultâneas; acima disso o custo de escrita/ leitura pode ser proibitivo. |

### O que **não** dá no navegador e por quê  

| Limitação | Motivo |
|-----------|--------|
| **Clusterização automática de 128 triângulos por cluster em tempo real** | WebGPU ainda não oferece *atomic counters* ou *dynamic allocation* de forma eficiente; em WebGL2 não há suporte a *compute shaders* para gerar clusters a cada frame. |
| **DAG de LODs com atualização em GPU** | Manipular grafos dirigidos acíclicos requer *pointer chasing* e *indireções* que são caras ou inexistentes nos shaders de WebGL2; WebGPU permite *storage buffers* mas a latência de leitura de GPU‑CPU impede atualização em tempo real para cenas massivas. |
| **Virtual Shadow Maps para dezenas de luzes móveis** | O número de *writes* concorrentes ao atlas de sombras excede os limites de *write bandwidth* e *synchronization* disponíveis em GPUs móveis via WebGPU; em WebGL2 não há *imageStore* para múltiplas luzes simultâneas. |
| **Derivadas AD completas via templates C++** | Não há C++ no pipeline de shaders do navegador; apenas linguagens de shader (WGSL/GLSL). Portanto a implementação de AD precisa ser reescrita manualmente, o que pode perder parte das otimizações originais. |
| **Descompressão de geometria em tempo real com streaming de dados binários** | Navegadores impõem limites de *fetch* e *buffer mapping* que tornam a descompressão “on‑the‑fly” de gigabytes de dados inviável; é preciso pré‑carregar e pré‑descomprimir em assets. |

Em resumo, as ideias centrais – imposters octaédricos, HZB culling, compressão de vértices e uso de buffers de visibilidade – podem ser adaptadas ao Three.js tanto em WebGPU quanto em WebGL2, enquanto as partes mais pesadas de Nanite (clusterização automática, DAG de LODs completo e VSM para muitas luzes) exigiriam simplificações ou pré‑processamento offline para serem viáveis em dispositivos móveis.