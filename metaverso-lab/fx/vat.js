// VAT (Vertex Animation Textures) do OpenVAT em Three.js.
// Cada coluna da textura é um vértice, cada linha um quadro; o valor (0..1) é remapeado entre min e max
// e somado à posição de repouso no espaço do objeto. O canal uv1 do FBX diz onde cada vértice fica na textura.
import * as THREE from "three";

export function materialVAT(base, { posicoes, normais = null, min, max, quadros, fps = 24, instanciado = false }) {
  const mat = base.clone();
  const altura = posicoes.image.height, largura = posicoes.image.width;
  const u = {
    uVat: { value: posicoes }, uVnrm: { value: normais }, uMin: { value: new THREE.Vector3(...min) }, uMax: { value: new THREE.Vector3(...max) },
    uQuadros: { value: quadros }, uFps: { value: fps }, uTempo: { value: 0 }, uTam: { value: new THREE.Vector2(largura, altura) },
  };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      attribute vec2 vatUv;
      ${instanciado ? "attribute vec2 vatFase; // x = deslocamento em quadros, y = velocidade" : ""}
      uniform sampler2D uVat; ${normais ? "uniform sampler2D uVnrm;" : ""}
      uniform vec3 uMin, uMax; uniform float uQuadros, uFps, uTempo; uniform vec2 uTam;
      ivec2 vatPx(float q){ return ivec2(int(vatUv.x * uTam.x), int((vatUv.y * uTam.y)) - int(q)); }
      float vatQ(){ ${instanciado ? "return mod(uTempo * uFps * vatFase.y + vatFase.x, uQuadros);" : "return mod(uTempo * uFps, uQuadros);"} }`)
    .replace("#include <beginnormal_vertex>", normais ? `
      float q_ = vatQ(); float q0_ = floor(q_), q1_ = mod(q0_ + 1.0, uQuadros);
      vec3 objectNormal = normalize(mix(texelFetch(uVnrm, vatPx(q0_), 0).rgb, texelFetch(uVnrm, vatPx(q1_), 0).rgb, q_ - q0_) * 2.0 - 1.0);
      #ifdef USE_TANGENT
        vec3 objectTangent = vec3( tangent.xyz );
      #endif` : "#include <beginnormal_vertex>")
    .replace("#include <begin_vertex>", `
      float q = vatQ(); float q0 = floor(q), q1 = mod(q0 + 1.0, uQuadros);
      vec3 o0 = texelFetch(uVat, vatPx(q0), 0).rgb, o1 = texelFetch(uVat, vatPx(q1), 0).rgb;
      vec3 transformed = position + uMin + mix(o0, o1, q - q0) * (uMax - uMin);`);
  };
  mat.customProgramCacheKey = () => "vat" + (normais ? 1 : 0) + (instanciado ? 1 : 0);
  return { material: mat, atualizar: (t) => { u.uTempo.value = t; }, uniformes: u };
}

// prepara a geometria vinda do FBXLoader: copia uv1 para o atributo vatUv
export function geometriaVAT(geo) {
  const uv1 = geo.attributes.uv1 || geo.attributes.uv2;
  geo.setAttribute("vatUv", uv1);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); // a animação sai da caixa de repouso
  return geo;
}

export function texturaDados(t) { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true; return t; }

// Recentraliza o VAT: tira de cada quadro o deslocamento médio (o voo pelo caminho), deixando só o bater de asas
// no lugar. Devolve a nova textura (offsets reais em half float, min=0 max=1) e a trajetória média por quadro.
export function centralizarVAT(tex, geo, { min, max, quadros }) {
  const W = tex.image.width, H = tex.image.height, src = tex.image.data;
  const uv = geo.attributes.vatUv, cols = new Set();
  for (let i = 0; i < uv.count; i++) cols.add(Math.floor(uv.getX(i) * W));
  const linha0 = Math.floor(uv.getY(0) * H);
  const half = src instanceof Uint16Array, ler = half ? THREE.DataUtils.fromHalfFloat : (v) => v;
  const out = new Uint16Array(W * H * 4), traj = new Float32Array(quadros * 3);
  for (let q = 0; q < quadros; q++) {
    const y = linha0 - q; if (y < 0) break;
    const m = [0, 0, 0];
    for (const x of cols) for (let c = 0; c < 3; c++) m[c] += min[c] + ler(src[(y * W + x) * 4 + c]) * (max[c] - min[c]);
    for (let c = 0; c < 3; c++) m[c] /= cols.size, traj[q * 3 + c] = m[c];
    for (const x of cols) {
      const k = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) out[k + c] = THREE.DataUtils.toHalfFloat(min[c] + ler(src[k + c]) * (max[c] - min[c]) - m[c]);
      out[k + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  return { textura: texturaDados(t), trajetoria: traj, min: [0, 0, 0], max: [1, 1, 1] };
}
