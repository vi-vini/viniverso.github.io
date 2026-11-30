// lava.js
// Módulo ES para Three.js r170 – efeito de lava low‑poly pastel
// ------------------------------------------------------------
// Exporta: criarLava(original) → { material, atualizar(tempo) }
// ------------------------------------------------------------

import * as THREE from "three";

/**
 * Cria um material baseado no MeshStandardMaterial original,
 * adicionando emissividade pulsante e ruído animado nas UVs.
 *
 * @param {THREE.MeshStandardMaterial} original - material vindo do glTF
 * @returns {{ material: THREE.MeshStandardMaterial, atualizar: (t:number)=>void }}
 */
export function criarLava(original) {
  // Clone para não modificar o material original do glTF
  const material = original.clone();

  // Uniforme de tempo que será atualizado externamente
  material.onBeforeCompile = (shader) => {
    // ---------- Uniformes ----------
    shader.uniforms.uTempo = { value: 0 };

    // ---------- Varyings ----------
    shader.vertexShader = `
      varying vec2 vUv;
      ${shader.vertexShader}
    `.replace(
      /void\s+main\s*\(\s*\)\s*{/,
      `void main() {
        vUv = uv;`
    );

    // ---------- Funções GLSL ----------
    const ruido2D = `
      // Simplex noise 2D – versão compacta
      vec3 mod289(vec3 x){return x - floor(x * (1.0/289.0)) * 289.0;}
      vec2 mod289(vec2 x){return x - floor(x * (1.0/289.0)) * 289.0;}
      vec3 permute(vec3 x){return mod289(((x*34.0)+1.0)*x);}
      float snoise(vec2 v){
        const vec4 C = vec4(0.211324865405187,  // (3.0-sqrt(3.0))/6.0
                          0.366025403784439,  // 0.5*(sqrt(3.0)-1.0)
                         -0.577350269189626,  // -1.0 + 2.0 * C.x
                          0.024390243902439); // 1.0 / 41.0
        vec2 i  = floor(v + dot(v, C.yy) );
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1;
        i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
              + i.x + vec3(0.0, i1.x, 1.0 ));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m ;
        m = m*m ;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
        vec3 g;
        g.x  = a0.x  * x0.x + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }
    `;

    // ---------- Fragment Shader ----------
    shader.fragmentShader = `
      varying vec2 vUv;
      uniform float uTempo;
      ${ruido2D}
      ${shader.fragmentShader}
    `.replace(
      /void\s+main\s*\(\s*\)\s*{/,
      `void main() {
        // deslocamento UV animado por ruído
        vec2 uv = vUv;
        float n = snoise(uv * 3.0 + uTempo * 0.5);
        uv += n * 0.02; // leve distorção
        // amostra textura original (se houver)
        vec4 texColor = vec4(1.0);
        #ifdef USE_MAP
          texColor = texture2D(map, uv);
        #endif
        // cor base = cor original ou textura
        vec3 base = texColor.rgb * ${material.color.isColor ? `vec3(${material.color.r},${material.color.g},${material.color.b})` : 'vec3(1.0)'};
        // emissividade pulsante (laranja‑vermelho)
        float pulse = 0.5 + 0.5 * sin(uTempo * 2.0);
        vec3 emissive = mix(vec3(1.0,0.4,0.0), vec3(1.0,0.0,0.0), pulse);
        // combina iluminação padrão com emissivo
        gl_FragColor = vec4(base, texColor.a);
        gl_FragColor.rgb += emissive * 0.6; // intensidade emissiva
        // mantém fog, lights, etc. (Three.js já trata depois)
      `
    );

    // Guardar referência ao shader para atualização do tempo
    material.userData._lavaShader = shader;
  };

  // Função para atualizar o uniforme de tempo a cada frame
  function atualizar(tempo) {
    const shader = material.userData._lavaShader;
    if (shader && shader.uniforms && shader.uniforms.uTempo) {
      shader.uniforms.uTempo.value = tempo;
    }
  }

  // Retorna material pronto e função de atualização
  return { material, atualizar };
}
