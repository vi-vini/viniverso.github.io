# Próximos ciclos verificáveis

## Estado

- [x] Diagnosticar site, renderizadores e Git; criar branch isolada.
- [x] Clonar/testar Gausify Orbit independentemente: testes unitários, build e falha registrados.
- [x] Inspecionar API e limites do Brush.
- [x] Decodificar vídeo real licenciado e medir extração de quadros.
- [ ] Obter poses válidas do vídeo ou de dataset pequeno alternativo com câmera móvel.
- [ ] Treinar 3DGS real e exportar PLY/SOG; inspecionar em visor de splats.
- [ ] Comparar com pipeline COLMAP/Nerfstudio/gsplat sob mesmo conjunto de vistas.
- [ ] Extrair e validar malha, com original e reparações separadas.
- [ ] Medir compressão PLY/SOG/SPZ e carga progressiva.
- [ ] Verificar browser desktop com GPU real e aparelho móvel físico.
- [ ] Medir qualidade e classificar candidatos com notas justificadas.

## Próxima prova de conceito

1. Fazer um backend que gere um resultado espacial real, preserve os parâmetros e exponha sua proveniência.
2. Importar seu arquivo no laboratório e conferir navegação por vários ângulos. Marcar claramente nuvem de pontos, splat treinado e malha.
3. Repetir sobre a mesma captura/vistas com um segundo método quando o hardware permitir; comparar custo e erros.
4. Só então testar integração Brush: instalar Rust 1.99/wasm-pack em ambiente isolado, compilar o módulo fixado, usar Chrome/Edge com WebGPU e executar exportação real.

## Critério para fabricar

Escala calibrada, malha manifold/watertight, autointerseções, normais, faces degeneradas, espessura e tolerância de material/processo medidos. Sem esses dados, STL/OBJ/GLB são artefatos experimentais, não peças prontas para impressão ou usinagem.
