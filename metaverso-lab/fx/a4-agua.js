// modulo-agua.js
// Three.js 0.170 – módulo ES que cria um material de água low‑poly pastel.
// Exporta: criarAgua(original) → { material, atualizar(tempo) }

import * as THREE from "three";

/**
 * Cria material de água a partir de um objeto original (ex.: Mesh).
 * @param {THREE.Mesh} original – objeto que contém a cor base (material.color).
 * @returns {{ material: THREE.MeshStandardMaterial, atualizar: (t:number)=>void }}
 */
export function criarAgua(original) {
  // cor base do original (fallback para azul pastel)
  const corBase = (original?.material?.color ?? new THREE.Color(0x66aaff)).clone();

  // material padrão com transparência e metalness/roughness suaves
  const material = new THREE.MeshStandardMaterial({
    color: corBase,
    transparent: true,
    opacity: 0.85,
    roughness: 0.4,
    metalness: 0.0,
    side: THREE.DoubleSide,
    flatShading: true,
  });

  // parâmetros de onda (podem ser ajustados em tempo real)
  const ondas = [
    { dir: new THREE.Vector2(1, 0),   freq: 0.8, phase: 0,   amp: 0.25 },
    { dir: new THREE.Vector2(0.5, 0.86), freq: 1.1, phase: 1.2, amp: 0.25 },
    { dir: new THREE.Vector2(-0.7, 0.4), freq: 0.6, phase: 2.5, amp: 0.25 },
  ];

  // Uniformes customizados – objeto independente que será ligado ao shader
  const uniforms = {
    uTime:       { value: 0 },
    uAmplitudes:{ value: ondas.map(o => o.amp) },
    uFrequencies:{ value: ondas.map(o => o.freq) },
    uPhases:    { value: ondas.map(o => o.phase) },
    uDirections:{ value: ondas.map(o => o.dir) }, // array de Vector2
    uBaseColor: { value: corBase },
  };

  // shader customizado via onBeforeCompile
  material.onBeforeCompile = (shader) => {
    // liga os uniformes externos ao shader
    shader.uniforms.uTime        = uniforms.uTime;
    shader.uniforms.uAmplitudes  = uniforms.uAmplitudes;
    shader.uniforms.uFrequencies = uniforms.uFrequencies;
    shader.uniforms.uPhases      = uniforms.uPhases;
    shader.uniforms.uDirections  = uniforms.uDirections;
    shader.uniforms.uBaseColor   = uniforms.uBaseColor;

    // ---------- VERTEX ----------
    // adiciona um varying para usar a posição deslocada no fragment
    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      `#include <common>\nvarying vec3 vPosition;`
    );

    // calcula a soma das ondas e desloca a altura
    const vertexChunk = `
      // soma das ondas
      float wave = 0.0;
      for (int i = 0; i < 3; i++) {
        vec2 dir = uDirections[i];
        float f = uFrequencies[i];
        float a = uAmplitudes[i];
        float p = uPhases[i];
        float proj = dot(position.xz, dir);
        wave += a * sin( f * proj + uTime + p );
      }
      transformed.y += wave;
      vPosition = transformed;
    `;

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>\n${vertexChunk}`
    );

    // ---------- FRAGMENT ----------
    // inclui o varying no fragment
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <common>",
      `#include <common>\nvarying vec3 vPosition;`
    );

    // cálculo de cor personalizado antes da saída padrão
    const fragmentChunk = `
      // normal derivada a partir da posição deslocada
      vec3 dpdx = dFdx(vPosition);
      vec3 dpdy = dFdy(vPosition);
      vec3 normal = normalize(cross(dpdy, dpdx));

      // soma das ondas (mesma fórmula do vertex)
      float wave = 0.0;
      for (int i = 0; i < 3; i++) {
        vec2 dir = uDirections[i];
        float f = uFrequencies[i];
        float a = uAmplitudes[i];
        float p = uPhases[i];
        float proj = dot(vPosition.xz, dir);
        wave += a * sin( f * proj + uTime + p );
      }

      // espuma clara onde a onda está alta
      float foam = smoothstep(0.18, 0.25, wave);
      vec3 foamColor = vec3(1.0);

      // cor base + espuma
      vec3 base = uBaseColor;
      vec3 finalColor = mix(base, foamColor, foam);

      // iluminação simples (lambert + specular)
      vec3 lightDir = normalize(vec3(0.5, 1.0, 0.75));
      float NdotL = max(dot(normal, lightDir), 0.0);
      vec3 diffuse = finalColor * NdotL;

      vec3 viewDir = normalize(-vViewPosition);
      vec3 halfDir = normalize(lightDir + viewDir);
      float NdotH = max(dot(normal, halfDir), 0.0);
      float spec = pow(NdotH, 16.0);
      vec3 specular = vec3(0.8) * spec;

      vec3 color = diffuse + specular;
    `;

    // insere antes da inclusão do output padrão
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <output_fragment>",
      `${fragmentChunk}\ngl_FragColor = vec4(color, opacity);\n#include <output_fragment>`
    );
  };

  // Função de atualização de tempo (chamar a cada frame)
  // correção (Claude): declara os uniforms nos dois estágios
  const _obc = material.onBeforeCompile;
  material.onBeforeCompile = (shader) => {
    _obc(shader);
    const dec = "uniform float uTime; uniform float uAmplitudes[3]; uniform float uFrequencies[3]; uniform float uPhases[3]; uniform vec2 uDirections[3]; uniform vec3 uBaseColor;\n";
    for (const k of ["vertexShader", "fragmentShader"]) {
      shader[k] = shader[k].replace(/uniform\s+(float|vec2|vec3)\s+u(Time|Amplitudes|Frequencies|Phases|Directions|BaseColor)[^;]*;/g, "");
      shader[k] = dec + shader[k];
    }
  };
  const atualizar = (tempo) => {
    uniforms.uTime.value = tempo;
  };

  return { material, atualizar };
}
