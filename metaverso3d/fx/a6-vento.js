// windLowPoly.js
// Módulo ES para Three.js r170 – efeito de vento low‑poly pastel

import * as THREE from "three";

/**
 * Aplica efeito de vento a um MeshStandardMaterial de folhagem.
 * @param {THREE.MeshStandardMaterial} material - material com alphaTest (folhagem).
 * @param {{ forca?: number, escala?: number }} [options] - força e escala do vento.
 * @returns {{ atualizar(tempo: number): void }} - método para atualizar a animação.
 */
export function aplicarVento(material, { forca = 0.15, escala = 0.4 } = {}) {
    // Uniformes que serão inseridos no shader
    const uniforms = {
        uWindTime: { value: 0 },
        uWindForce: { value: forca },
        uWindScale: { value: escala },
    };

    // Função de compilação customizada
    material.onBeforeCompile = (shader) => {
        // injeta os uniformes
        shader.uniforms.uWindTime = uniforms.uWindTime;
        shader.uniforms.uWindForce = uniforms.uWindForce;
        shader.uniforms.uWindScale = uniforms.uWindScale;

        // adiciona chave de cache para evitar recompilações desnecessárias
        shader.customProgramCacheKey = () => {
            return `wind_${forca}_${escala}`;
        };

        // ---------- VERTEX SHADER ----------
        // declarações de uniformes e varyings adicionais
        const vertexHeader = `
            uniform float uWindTime;
            uniform float uWindForce;
            uniform float uWindScale;
            // fase baseada na posição mundial (evita sincronismo)
            float windPhase(vec3 worldPos) {
                return dot(worldPos.xz, vec2(12.9898,78.233)) * 43758.5453;
            }
        `;

        // código que será inserido antes de `gl_Position = ...`
        const vertexBody = `
            // calcula altura relativa (y acima da base do objeto)
            float heightFactor = (position.y + 1.0) / 2.0; // assume Y∈[-1,1] típico low‑poly
            // duas ondas de vento
            float freq1 = 1.5;
            float freq2 = 3.2;
            float phase = windPhase(worldPosition);
            float wind1 = sin(freq1 * uWindTime + phase);
            float wind2 = cos(freq2 * uWindTime * 0.5 + phase * 0.7);
            // deslocamento final
            float disp = (wind1 + wind2) * uWindForce * uWindScale * heightFactor;
            // move ao longo do eixo X (pode ser XZ para efeito mais amplo)
            transformed.x += disp;
        `;

        // insere o header após as declarações de uniformes existentes
        shader.vertexShader = shader.vertexShader.replace(
            /(#include <common>)/,
            `$1\n${vertexHeader}`
        );

        // insere o body antes da linha que calcula gl_Position
        shader.vertexShader = shader.vertexShader.replace(
            /(\bgl_Position\s*=\s*projectionMatrix\s*\*\s*modelViewMatrix\s*\*\s*vec4\([\s\S]*?;)/,
            `${vertexBody}\n$1`
        );

        // ---------- FRAGMENT SHADER ----------
        // garante que o material ainda receba sombras e neblina (não altera nada)
        // mas precisamos manter o bloco de código padrão para que o compilador
        // não otimize fora os uniforms usados.
        // Nenhuma modificação extra necessária.

        // salva referência ao shader para atualização de uniformes externos
        material.userData._windShader = shader;
    };

    // garante que o material seja recompilado caso já esteja pronto
    material.needsUpdate = true;

    // método de atualização externo
    function atualizar(tempo) {
        uniforms.uWindTime.value = tempo;
        // força atualização do shader (não estraga performance)
        if (material.userData._windShader) {
            material.userData._windShader.uniforms.uWindTime.value = tempo;
        }
    }

    return { atualizar };
}
