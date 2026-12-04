// plasma.js — módulo ES para Three.js r170
import * as THREE from "three";

/**
 * Cria um material de plasma emissivo aditivo.
 * @param {THREE.Mesh} original - Mesh cuja cor base será usada como tom dominante.
 * @returns {{ material: THREE.ShaderMaterial, atualizar: (tempo:number)=>void }}
 */
export function criarPlasma(original) {
    // cor base do objeto original (fallback para amarelo)
    const baseColor = (original?.material?.color ?? new THREE.Color(0xffd400)).clone();

    // uniformes usados no shader
    const uniforms = {
        uTime: { value: 0 },
        uBaseColor: { value: baseColor },
        uPalette: {
            // amarelo → laranja → magenta
            value: [
                new THREE.Color(0xffe066), // amarelo pastel
                new THREE.Color(0xffa366), // laranja pastel
                new THREE.Color(0xff66b2)  // magenta pastel
            ]
        }
    };

    // shader simples que soma senos em UV e posição para gerar padrão de plasma
    const vertexShader = `
        varying vec2 vUv;
        varying vec3 vPos;
        void main() {
            vUv = uv;
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        uniform float uTime;
        uniform vec3 uBaseColor;
        uniform vec3 uPalette[3];
        varying vec2 vUv;
        varying vec3 vPos;

        // função de mistura de cores da paleta
        vec3 palette(float t) {
            // t em [0,1] -> interpolação cíclica entre 3 cores
            float segment = t * 3.0;
            int i = int(floor(segment)) % 3;
            int j = (i + 1) % 3;
            float f = fract(segment);
            return mix(uPalette[i], uPalette[j], f);
        }

        void main() {
            // padrão de plasma usando combinações de senos
            float p = sin(vUv.x * 10.0 + uTime)
                    + sin(vUv.y * 12.0 - uTime * 0.8)
                    + sin((vPos.x + vPos.y) * 4.0 + uTime * 1.2);
            p = sin(p * 1.5); // reforça variação
            p = (p + 1.0) * 0.5; // normaliza para [0,1]

            // cor da paleta + influência da cor base
            vec3 col = palette(p);
            col = mix(col, uBaseColor, 0.25); // base como tom dominante

            // brilho suave (cintilação)
            float glow = 0.5 + 0.5 * sin(uTime * 2.0 + p * 6.2831);
            col *= glow;

            gl_FragColor = vec4(col, 0.75); // transparência leve
        }
    `;

    const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
    });

    // método de atualização de tempo
    function atualizar(tempo) {
        uniforms.uTime.value = tempo;
    }

    return { material, atualizar };
}
