# Proposta: Viniverso Procedural Vegetation Engine

Proposta para transformar o laboratório numa ferramenta autoral de geração orgânica que alimente o jogo *Quatro Momentos* e o site sem trocar o que já funciona. Baseada no que foi medido e visto em [RELATORIO.md](RELATORIO.md).

## Princípios

1. **Geração separada da renderização.** O motor produz dados (esqueleto + malhas por parte + metadados) num formato estável; quem desenha é o renderizador do Viniverso. O laboratório já funciona assim: sete geradores alimentam a mesma cena sem que a cena importe uma linha deles.
2. **Nada substitui o consolidado sem prova.** O jogo segue em three 0.170 + WebGL2, com instancing, faixas de LOD, impostores e o streaming HDS. O caminho WebGPU (three 0.187, `MeshletDrawingPipeline`) entra como modo opcional, como já é no experimento `cena1-nanite`, e só vira padrão quando a medição no celular mostrar vantagem.
3. **Assar fora, carregar pronto.** Gerar no navegador é bom para editar; para o jogo, as árvores saem do motor como GLB comprimido (meshopt), com LODs e impostores, e entram no pipeline de assets que o jogo já tem (`jogo/arv`, `hdn`).
4. **Licenças respeitadas.** Código de terceiros só entra como dependência isolada (worker empacotado com licença) ou como ideia reimplementada; nada é copiado para o núcleo autoral.

## Camadas

```
┌───────────────────────────────────────── edição ─────────────────────────────────────────┐
│ laboratório (esta página): controles, presets, L-system editável, comparação, medição     │
└───────────────────────────────┬──────────────────────────────────────────────────────────┘
                                │ parâmetros (JSON versionado, seed determinística)
┌───────────────────────────────▼──────────── geração (Web Worker / Node) ─────────────────┐
│ 1 crescimento   colonização do espaço · L-system paramétrico · Weber–Penn · (receitas)   │
│ 2 esqueleto     grafo de nós: posição, raio (modelo de tubos), ordem, tipo da parte       │
│ 3 órgãos        raízes (superficiais, sapopemas, rizóforos, pendentes, pneumatóforos),   │
│                 cipós, epífitas, folhas/flores em cartões ou cachos                       │
│ 4 malha         tubos com transporte paralelo + colar  │  SDF por cadeia + Marching Cubes │
│ 5 LOD           estrutural (subconjunto do LOD0) · meshopt · impostor · meshlets           │
└───────────────────────────────┬──────────────────────────────────────────────────────────┘
                                │ formato comum viniverso.vegetacao/1 (arrays tipados)
┌───────────────────────────────▼──────────── renderização ────────────────────────────────┐
│ WebGL2 (jogo)   InstancedMesh por parte e por LOD, impostor, faixas de distância, HDS     │
│ WebGPU (opção)  InstancedMesh → MeshletDrawingPipeline: recorte e LOD por cluster na GPU   │
│ exportação      GLB + meshopt (EXT_meshopt_compression), LODs nomeados, atlas de folhas   │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

## O que incorporar, de onde

| Técnica | Situação no motor autoral | Fonte de referência (só ideia, sem copiar código) |
| --- | --- | --- |
| Colonização do espaço | feita, com grade de hash e fustes que sobem até a copa | Runions et al. 2007; threejs-worldgen |
| L-system paramétrico | feito, gramática editável na página | Prusinkiewicz & Lindenmayer; TurboTwig, SeedThree |
| Weber–Penn | versão simplificada | Weber & Penn 1995; SeedThree, EZ-Tree |
| Transporte paralelo | feito (dupla reflexão) | Wang et al. 2008 |
| Fusão volumétrica | feita: SDF de cones arredondados, mínimo comum dentro da cadeia, mínimo suave entre cadeias, lâminas para sapopemas; tipo da parte preservado por voxel | Fantasy Trees (base SDF), Quilez (sdRoundCone) |
| Solda por CSG | não feita | TurboTwig (manifold-3d): alternativa para junções exatas em LOD0 de herói |
| Folhas com textura própria por espécie | atlas único do laboratório | ProcThreeTree (`generateMaps` sem GPU): o motor deve gerar o atlas por espécie |
| Catálogo botânico | 12 presets | ProcThreeTree (1.457 plantas, biomas brasileiros) como referência de proporções |
| Meshlets / GPU culling | contagem e visualização; WebGPU via pipeline do three | three 0.187 `MeshletDrawingPipeline`, protótipo WebGL2 de `estudo-nanite` |

## Próximos passos (em ordem)

1. **Atlas de folhas por espécie** gerado pelo motor (forma, nervura, cor, normal, translucidez), assado num canvas no worker (OffscreenCanvas) — é a maior diferença visual medida contra o ProcThreeTree.
2. **Pipeline de assar**: `node gerar.mjs especie seed` → GLB com LOD0/1/2 + impostor + meshopt; validar no jogo trocando uma espécie das cenas por um asset assado, com o mesmo orçamento de triângulos de hoje.
3. **LOD**: manter o estrutural para a madeira (poda de galhos finos, menos segmentos) e o subconjunto de folhas; usar meshopt só como último passo. Medir de novo o IoU (meta ≥ 0,75 no LOD1 com ≤ 30% dos triângulos).
4. **Botânica**: validar os presets com referências (fotos de campo, literatura de manguezal, Caatinga e Mata Atlântica) e acrescentar espécies: mangue-branco, umburana, ipê-roxo, palmeiras (juçara, carnaúba), bromélias terrestres.
5. **Variação em floresta**: gerar K variantes por espécie (seeds) e distribuí-las por instância; o laboratório já mede 10.000 exemplares por espécie única.
6. **Compute WGSL** (opcional, só no modo WebGPU): escolha de LOD e recorte por instância num compute shader antes do `MeshletDrawingPipeline`; hoje a escolha por instância na CPU custa poucos ms para 10.000 árvores (ver relatório), então só vale se o celular mostrar gargalo ali.
7. **Celular**: rodar o benchmark do laboratório no aparelho do projeto e fixar orçamentos (triângulos por quadro, distância das faixas, resolução) a partir dos números medidos, como o jogo já faz com `QUAL`.

## Riscos

- **Fidelidade botânica não validada**: os presets descrevem o hábito geral da espécie; não foram comparados com medições de campo.
- **SDF tem custo e limite de resolução**: estruturas largas e finas (rizóforos do mangue) estouram o orçamento de voxels; por isso o mangue usa tubos com colar. A fusão vale para bases compactas (sapopemas), corais e anatomia.
- **WebGPU no celular**: o pipeline de meshlets exige WebGPU; o fallback continua sendo o WebGL2 do jogo.
- **Bibliotecas que mudam rápido** (ProcThreeTree teve commits no próprio dia da análise): manter o commit fixado em `vendor/pacotes.json`.
