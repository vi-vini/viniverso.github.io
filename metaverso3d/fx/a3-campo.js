// campoDeForca.js
// Módulo ES para Three.js r170
// Cria um material shader para efeito low‑poly pastel com fresnel ciano e brilho ascendente.

import * as THREE from "three";

/**
 * Cria o material de campo de força.
 * @param {Object} original - Objeto original, pode conter .map (THREE.Texture) e .mapOffsetSpeed (Vector2 opcional).
 * @returns {{material: THREE.ShaderMaterial, atualizar: (tempo:number)=>void}}
 */
export function criarCampoDeForca(original = {}) {
  // ---------- Uniformes ----------
  const uniforms = {
    time: { value: 0 },
    // textura opcional
    map: { value: original.map ?? null },
    // velocidade de rolagem da textura (UV)
    mapSpeed: { value: original.mapOffsetSpeed ?? new THREE.Vector2(0.02, 0.0) },
    // cor fresnel ciano
    fresnelColor: { value: new THREE.Color(0x4ff2ff) },
    // cor base pastel
    baseColor: { value: new THREE.Color(0xffffff) },
    // parâmetros de fresnel
    fresnelPower: { value: 3.0 },
    // intensidade da onda de brilho vertical
    waveSpeed: { value: 0.5 },
    waveHeight: { value: 0.4 },
    waveWidth: { value: 0.8 },
  };

  // ---------- Vertex Shader ----------
  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    #include <fog_pars_vertex>

    void main() {
      vUv = uv;
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPos.xyz;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = viewMatrix * worldPos;
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }
  `;

  // ---------- Fragment Shader ----------
  const fragmentShader = `
    uniform float time;
    uniform vec2 mapSpeed;
    uniform vec3 fresnelColor;
    uniform vec3 baseColor;
    uniform float fresnelPower;
    uniform float waveSpeed;
    uniform float waveHeight;
    uniform float waveWidth;

    varying vec2 vUv;
    varying vec3 vWorldPos;
    varying vec3 vNormal;

    ${THREE.ShaderChunk.fog_pars_fragment}

    #ifdef USE_MAP
      uniform sampler2D map;
    #endif

    void main() {
      // UV rolante
      vec2 uv = vUv + mapSpeed * time;

      // Cor da textura (se houver)
      vec4 texColor = vec4(1.0);
      #ifdef USE_MAP
        texColor = texture(map, uv);
      #endif

      // Fresnel
      vec3 viewDir = normalize(cameraPosition - vWorldPos);
      float fresnel = pow(1.0 - dot(viewDir, vNormal), fresnelPower);
      vec3 fresnelTerm = fresnelColor * fresnel;

      // Onda de brilho vertical baseada na altura Y do mundo
      float wave = sin((vWorldPos.y + time * waveSpeed) * waveWidth) * 0.5 + 0.5;
      wave = smoothstep(0.2, 1.0, wave) * waveHeight;

      // Cor final
      vec3 color = baseColor * texColor.rgb + fresnelTerm + wave;
      float alpha = texColor.a * 0.6 + wave * 0.4;

      gl_FragColor = vec4(color, alpha);

      // Neblina
      ${THREE.ShaderChunk.fog_fragment}
    }
  `;

  // ---------- Material ----------
  const material = new THREE.ShaderMaterial({
    uniforms: Object.assign(uniforms, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)),
    vertexShader,
    fragmentShader,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: true,
    // Define USE_MAP somente se a textura foi passada
    defines: original.map ? { USE_MAP: "" } : {},
  });

  // ---------- Atualização ----------
  function atualizar(tempo) {
    uniforms.time.value = tempo;
    // Se houver textura, avançamos o offset (opcional – aqui só para efeito visual)
    if (uniforms.map.value) {
      uniforms.map.value.offset.x = (tempo * uniforms.mapSpeed.value.x) % 1;
      uniforms.map.value.offset.y = (tempo * uniforms.mapSpeed.value.y) % 1;
    }
  }

  return { material, atualizar };
}
