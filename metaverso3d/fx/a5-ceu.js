import * as THREE from "three";
// sky.js
// Módulo ES para Three.js r170 – céu low‑poly pastel
// ---------------------------------------------------
// Exporta: criarCeu(cena, { corTopo, corHorizonte, corSol, direcaoSol })
//
// Uso:
// import * as THREE from "three";
// import { criarCeu } from "./sky.js";
// const cielo = criarCeu(scene, { corSol: '#fff1c9', direcaoSol: new THREE.Vector3(1, 1, 0) });
// function animate(t) {
//   cielo.atualizar(t, camera);   // t já está em segundos
//   renderer.render(scene, camera);
//   requestAnimationFrame(animate);
// }

export function criarCeu(
  cena,
  {
    corTopo = '#8f7fa8',
    corHorizonte = '#e9d6d8',
    corSol = '#fff1c9',
    direcaoSol = new THREE.Vector3(0.5, 0.8, 0.0),
  } = {}
) {
  // ---------- Uniformes ----------
  const uniforms = {
    uTime: { value: 0 },
    uTopo: { value: new THREE.Color(corTopo) },
    uHorizonte: { value: new THREE.Color(corHorizonte) },
    uSol: { value: new THREE.Color(corSol) },
    uDirecaoSol: { value: direcaoSol.clone().normalize() },
  };

  // ---------- Vertex Shader ----------
  const vertexShader = `
    varying vec3 vWorldPos;
    void main() {
      vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPos, 1.0);
    }
  `;

  // ---------- Fragment Shader ----------
  const fragmentShader = `
    precision highp float;

    uniform float uTime;
    uniform vec3 uTopo;
    uniform vec3 uHorizonte;
    uniform vec3 uSol;
    uniform vec3 uDirecaoSol;

    varying vec3 vWorldPos;

    // hash
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

    // noise 2D
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    // fbm (3 octaves)
    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      float frequency = 0.5;
      for (int i = 0; i < 3; i++) {
        value += amplitude * noise(p * frequency);
        frequency *= 2.0;
        amplitude *= 0.5;
      }
      return value;
    }

    // posterização simples
    vec3 posterize(vec3 c, float steps) {
      return floor(c * steps) / steps;
    }

    void main() {
      // altura normalizada (y up)
      float h = normalize(vWorldPos).y * 0.5 + 0.5; // 0 = baixo, 1 = alto

      // gradiente do céu
      vec3 skyColor = mix(uHorizonte, uTopo, smoothstep(0.2, 0.8, h));

      // halo do sol (distância angular)
      float solDist = max(dot(normalize(vWorldPos), uDirecaoSol), 0.0);
      float halo = pow(solDist, 20.0);
      skyColor += uSol * halo * 0.5;

      // nuvens procedurais (fbm em coordenadas esféricas)
      vec2 uv = vec2(
        atan(vWorldPos.z, vWorldPos.x) / 6.2831853071 + 0.5,
        asin(vWorldPos.y / length(vWorldPos)) / 3.1415926535 + 0.5
      );
      float clouds = fbm(uv * 3.0 + uTime * 0.01);
      clouds = smoothstep(0.45, 0.55, clouds);
      skyColor = mix(skyColor, skyColor + vec3(0.2), clouds * 0.4);

      // posterizar para low‑poly
      skyColor = posterize(skyColor, 8.0);

      gl_FragColor = vec4(skyColor, 1.0);
      #include <colorspace_fragment>
    }
  `;

  // ---------- Material ----------
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    transparent: false,
  });

  // ---------- Geometria ----------
  const geometry = new THREE.SphereGeometry(4000, 32, 32);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = -10;          // garante que fique atrás de tudo
  mesh.frustumCulled = false;      // nunca cullado
  cena.add(mesh);                  // adiciona à cena recebida

  // ---------- Função de atualização ----------
  function atualizar(tempo, camera) {
    // tempo já vem em segundos, não dividir por 1000
    uniforms.uTime.value = tempo;
    if (camera) {
      // mantêm a esfera centrada na câmera
      mesh.position.copy(camera.position);
    }
  }

  // Expor API
  return {
    malha: mesh,
    atualizar,
  };
}
