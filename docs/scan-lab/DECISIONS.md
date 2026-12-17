# Decisões e alternativas

## D1 — Isolar a rota experimental

**Evidência:** Viniverso usa Three 0.170/WebGL; Gausify Orbit usa Three 0.186/WebGPU/React. **Decisão:** não modificar main nem trocar o renderizador do jogo. Desenvolver em experimental/video-to-3dgs e adaptar módulos somente após prova funcional. **Revisão:** comparar custo real de duas instâncias Three versus uma integração controlada.

## D2 — Poses são uma etapa explícita

**Evidência:** Brush aceita dataset com poses; não processa vídeo bruto. **Decisão:** estimativa de câmeras será contrato separado do treinamento. **Revisão:** testar SfM convencional e IA sobre os mesmos quadros, incluindo erro de reprojeção e vistas de avaliação.

## D3 — PLY não define a semântica do asset

**Evidência:** PLY pode transportar pontos, gaussianas ou geometria, enquanto GLB pode conter malha ou extensão de splat. **Decisão:** o projeto registrará esquema, origem e etapa de criação; a interface não chamará pontos de 3DGS treinado. **Revisão:** validar leitores/escritores por inspeção do cabeçalho e renderização.

## D4 — Dataset licenciado primeiro, sem histórico Git

**Evidência:** vídeo de escultura no Commons traz CC BY-SA 4.0, 2,16 MB, 49,32 s; extração foi medida. **Decisão:** usar como controle de infraestrutura e manter vídeo/quadros fora do Git. **Limite:** objeto giratório, fundo estático, falta escala e provável dificuldade de SfM. **Revisão:** escolher segundo dataset com câmera móvel para controle de qualidade.

## D5 — Não afirmar performance sem hardware

**Evidência:** ambiente Linux Cloud sem GPU acessível e sem Brush WASM. **Decisão:** resultados de treino WebGPU, VRAM, FPS móvel e qualidade ficam N/A até teste real. **Revisão:** desktop GPU e celular físico com mesmos assets/câmera/perfil.

## D6 — Componentes com restrição separados

**Evidência:** RMBG-1.4 e várias abordagens de superfície/IA têm licença não comercial; OpenMVS é AGPL. **Decisão:** não introduzir esses pesos/códigos no produto sem revisão de uso e redistribuição. Priorizar alternativas permissivas e registrar versões.
