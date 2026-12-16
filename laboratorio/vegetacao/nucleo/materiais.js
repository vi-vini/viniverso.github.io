// Materiais PBR do laboratório: os MESMOS para todos os geradores (comparação justa). Texturas desenhadas em canvas
// no carregamento (sem arquivos): casca (cor + normal + rugosidade) e um atlas 4×2 de silhuetas de folha.
// No WebGL2 a casca pode usar projeção triplanar (independe do UV de cada biblioteca); no WebGPU usa o UV.
import * as THREE from 'three';

const FORMAS = ['oval', 'lanceolada', 'composta', 'grande', 'acicular', 'flor', 'bromelia', 'escama', 'ramo-oval', 'ramo-lanceolada', 'ramo-composta', 'ramo-grande', 'ramo-flor', 'ramo-acicular', 'ramo-escama', 'vazio'];

function ruido2(seed = 1) {
  const p = new Uint8Array(512); let s = seed >>> 0 || 1;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const perm = [...Array(256).keys()].sort(() => r() - 0.5);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const g = (h, x, y) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y);
  return (x, y) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y);
    const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), a = p[X] + Y, b = p[X + 1] + Y;
    const l = (A, B, t) => A + (B - A) * t;
    return l(l(g(p[a], x, y), g(p[b], x - 1, y), u), l(g(p[a + 1], x, y - 1), g(p[b + 1], x - 1, y - 1), u), v);
  };
}

/** Casca: sulcos verticais com ruído (albedo em cinza, tingido pela cor de vértice) + normal derivada da altura. */
function texturasCasca(N = 512) {
  const n = ruido2(7), alt = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N;
    // periódico em u e v: amostra numa grade que se repete (8 sulcos ao redor)
    const w = n(u * 8 + n(v * 3, u * 2) * 0.6, v * 2.5) * 0.7 + n(u * 24, v * 9) * 0.3;
    alt[y * N + x] = Math.pow(Math.abs(w), 0.6);
  }
  const cor = new Uint8Array(N * N * 4), nor = new Uint8Array(N * N * 4), rug = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, h = alt[i];
    const hx = alt[y * N + ((x + 1) % N)] - alt[y * N + ((x - 1 + N) % N)], hy = alt[((y + 1) % N) * N + x] - alt[((y - 1 + N) % N) * N + x];
    const c = 120 + h * 135;
    cor.set([c, c * 0.97, c * 0.93, 255], i * 4);
    let nx = -hx * 3.5, ny = -hy * 3.5, nz = 1; const l = Math.hypot(nx, ny, nz);
    nor.set([(nx / l * 0.5 + 0.5) * 255, (ny / l * 0.5 + 0.5) * 255, (nz / l * 0.5 + 0.5) * 255, 255], i * 4);
    const ro = 200 + (1 - h) * 55; rug.set([255, ro, 0, 255], i * 4);
  }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: tex(cor, true), normalMap: tex(nor), roughnessMap: tex(rug) };
}

/** Atlas de folhas 4×4: a 1ª e a 2ª linha têm folhas soltas (silhueta em alfa, com nervura); a 3ª e a 4ª, cachos —
 *  um raminho com várias folhas num só cartão, o recurso usual de jogo para copa densa com poucos triângulos.
 *  A cor vem da cor de vértice de cada cartão. O UV cresce para cima; o canvas, para baixo (flipY). */
function atlasFolhas(W = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = W;
  const g = c.getContext('2d'), cel = W / 4;
  const folha = (cx, by, comp, larg, cor = '#e8e8e8') => { // base em by, ponta em by - comp
    g.fillStyle = cor; g.beginPath(); g.moveTo(cx, by);
    g.bezierCurveTo(cx + larg, by - comp * 0.25, cx + larg * 0.8, by - comp * 0.8, cx, by - comp);
    g.bezierCurveTo(cx - larg * 0.8, by - comp * 0.8, cx - larg, by - comp * 0.25, cx, by); g.fill();
    g.strokeStyle = 'rgba(110,110,110,0.55)'; g.lineWidth = Math.max(1, larg * 0.07); g.beginPath(); g.moveTo(cx, by); g.lineTo(cx, by - comp * 0.96); g.stroke();
  };
  const unica = (forma, cx, by, comp) => {
    switch (forma) {
      case 'oval': folha(cx, by, comp, comp * 0.36); break;
      case 'lanceolada': folha(cx, by, comp, comp * 0.15); break;
      case 'composta': {
        g.strokeStyle = '#c8c8c8'; g.lineWidth = Math.max(1, comp * 0.02); g.beginPath(); g.moveTo(cx, by); g.lineTo(cx, by - comp); g.stroke();
        for (let k = 0; k < 11; k++) { const y = by - comp * (0.12 + k * 0.078); for (const s of [-1, 1]) { g.save(); g.translate(cx, y); g.rotate(s * 1.05); folha(0, 0, comp * 0.3, comp * 0.075); g.restore(); } }
        break;
      }
      case 'grande': {
        folha(cx, by, comp, comp * 0.42);
        g.globalCompositeOperation = 'destination-out';
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(cx + s * comp * 0.36, by - comp * (0.3 + k * 0.2), comp * 0.1, comp * 0.035, s * 0.5, 0, 7); g.fill(); }
        g.globalCompositeOperation = 'source-over'; break;
      }
      case 'acicular': { g.strokeStyle = '#e0e0e0'; g.lineWidth = Math.max(1, comp * 0.012); for (let k = 0; k < 26; k++) { const a = -1.2 + (k / 25) * 2.4; g.beginPath(); g.moveTo(cx, by); g.lineTo(cx + Math.sin(a) * comp * 0.5, by - Math.cos(a) * comp * 0.95); g.stroke(); } break; }
      case 'flor': { const r = comp * 0.5; for (let k = 0; k < 5; k++) { g.save(); g.translate(cx, by - r); g.rotate((k / 5) * Math.PI * 2); folha(0, r * 0.05, r * 0.95, r * 0.42); g.restore(); } g.fillStyle = '#8a6a30'; g.beginPath(); g.arc(cx, by - r, r * 0.13, 0, 7); g.fill(); break; }
      case 'bromelia': folha(cx, by, comp, comp * 0.1); break;
      case 'escama': { g.fillStyle = '#ddd'; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(cx + (k % 3 - 1) * comp * 0.22, by - comp * (0.2 + Math.floor(k / 3) * 0.3), comp * 0.13, comp * 0.13, 0, 0, 7); g.fill(); } break; }
    }
  };
  // raminho: eixo levemente curvo com folhas alternadas apontando para fora e uma folha terminal
  const cacho = (forma, x0, y0) => {
    const cx = x0 + cel / 2, by = y0 + cel * 0.98, comp = cel * 0.92;
    g.strokeStyle = '#9a9a9a'; g.lineWidth = cel * 0.012; g.beginPath(); g.moveTo(cx, by); g.quadraticCurveTo(cx + cel * 0.05, by - comp * 0.5, cx, by - comp * 0.82); g.stroke();
    const n = forma === 'composta' ? 5 : forma === 'grande' ? 5 : forma === 'flor' ? 7 : 9, tam = forma === 'composta' ? comp * 0.42 : forma === 'grande' ? comp * 0.36 : forma === 'flor' ? comp * 0.24 : comp * 0.3;
    for (let k = 0; k < n; k++) {
      const t = 0.12 + (k / n) * 0.72, s = k % 2 ? 1 : -1, y = by - comp * t;
      g.save(); g.translate(cx + cel * 0.05 * Math.sin(t * 3), y); g.rotate(s * (0.95 - t * 0.35)); unica(forma, 0, 0, tam * (1 - t * 0.25)); g.restore();
    }
    g.save(); g.translate(cx, by - comp * 0.82); unica(forma, 0, 0, tam * 0.75); g.restore();
  };
  FORMAS.forEach((forma, i) => {
    const x0 = (i % 4) * cel, y0 = W - (Math.floor(i / 4) + 1) * cel; // linha 0 do UV fica embaixo no canvas
    g.save(); g.beginPath(); g.rect(x0 + 1, y0 + 1, cel - 2, cel - 2); g.clip();
    if (forma.startsWith('ramo-')) cacho(forma.slice(5), x0, y0);
    else if (forma !== 'vazio') unica(forma, x0 + cel / 2, y0 + cel * 0.98, cel * 0.94);
    g.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = true;
  return t;
}

/** Remenda o material com projeção triplanar em espaço do objeto (só WebGL2): o mesmo aspecto de casca em qualquer UV. */
function triplanar(mat, escala) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uEscTri = { value: escala };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosTri; varying vec3 vNorTri;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosTri = position; vNorTri = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosTri; varying vec3 vNorTri; uniform float uEscTri;\n' +
      'vec4 tri(sampler2D t){ vec3 w = pow(abs(normalize(vNorTri)), vec3(4.0)); w /= (w.x+w.y+w.z); vec3 p = vPosTri*uEscTri; return texture2D(t,p.zy)*w.x + texture2D(t,p.xz)*w.y + texture2D(t,p.xy)*w.z; }')
      .replace('#include <map_fragment>', '#ifdef USE_MAP\n diffuseColor *= tri(map);\n#endif')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\n roughnessFactor *= tri(roughnessMap).g;\n#endif');
  };
  mat.customProgramCacheKey = () => 'tri' + escala;
}

/** Translucidez barata das folhas: luz que atravessa a lâmina quando o sol está atrás (só WebGL2). */
function translucida(mat, forca) {
  const prev = mat.onBeforeCompile;
  mat.userData.forcaTransl = { value: forca };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTransl = mat.userData.forcaTransl;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTransl;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\n{ vec3 L = directionalLights[0].direction; float t = pow(clamp(dot(-geometryViewDir, L), 0.0, 1.0), 3.0) * uTransl; reflectedLight.indirectDiffuse += diffuseColor.rgb * directionalLights[0].color * t * 0.35; }\n#endif');
  };
  mat.customProgramCacheKey = () => 'transl';
}

export function criarMateriais({ webgpu = false } = {}) {
  const casca = texturasCasca();
  const atlas = atlasFolhas();
  const madeira = (cor, rug) => new THREE.MeshStandardMaterial({ color: cor, map: casca.map, normalMap: casca.normalMap, roughnessMap: casca.roughnessMap, roughness: rug, metalness: 0, vertexColors: true, normalScale: new THREE.Vector2(1, 1) });
  const M = {
    tronco: madeira(0xffffff, 0.95), galhos: madeira(0xffffff, 0.95), raizes: madeira(0xffffff, 0.97), cipos: madeira(0xffffff, 0.9), extras: madeira(0xffffff, 0.8),
    folhas: new THREE.MeshStandardMaterial({ color: 0xffffff, map: atlas, alphaTest: 0.4, alphaToCoverage: !webgpu, side: THREE.DoubleSide, roughness: 0.7, metalness: 0, vertexColors: true }),
    texturas: { ...casca, atlas },
  };
  M.lista = ['tronco', 'galhos', 'raizes', 'cipos', 'extras', 'folhas'];
  M.folhasNativas = new Set();
  M.webgpu = webgpu;
  M.config = { triplanar: !webgpu, escalaTriplanar: 1.6, rugosidadeCasca: 0.95, normalCasca: 1, rugosidadeFolha: 0.7, translucidez: 0.8, usarTextura: true, tintCasca: '#ffffff', tintFolha: '#ffffff' };
  M.aplicar = () => aplicarConfig(M);
  M.aplicar();
  return M;
}

export function aplicarConfig(M) {
  const c = M.config;
  for (const k of ['tronco', 'galhos', 'raizes', 'cipos', 'extras']) {
    const m = M[k];
    m.roughness = c.rugosidadeCasca; m.normalScale.set(c.normalCasca, c.normalCasca); m.color.set(c.tintCasca);
    m.vertexColors = !c.coresUniformes; if (c.coresUniformes) m.color.multiply(new THREE.Color(0.42, 0.33, 0.25));
    m.map = c.usarTextura ? M.texturas.map : null; m.normalMap = c.usarTextura ? M.texturas.normalMap : null; m.roughnessMap = c.usarTextura ? M.texturas.roughnessMap : null;
    if (!M.webgpu && c.triplanar && c.usarTextura) triplanar(m, c.escalaTriplanar); else { m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'uv'; }
    m.needsUpdate = true;
  }
  aplicarFolha(M, M.folhas);
  for (const m of M.folhasNativas) aplicarFolha(M, m);
}

function aplicarFolha(M, f) {
  const c = M.config, nativa = f !== M.folhas;
  f.roughness = c.rugosidadeFolha; f.color.set(c.tintFolha);
  f.vertexColors = !c.coresUniformes; if (c.coresUniformes && !nativa) f.color.multiply(new THREE.Color(0.17, 0.33, 0.1));
  if (!M.webgpu) translucida(f, c.translucidez);
  f.needsUpdate = true;
}

export function definirWireframe(M, on) { for (const k of M.lista) { M[k].wireframe = on; M[k].needsUpdate = true; } for (const m of M.folhasNativas) { m.wireframe = on; m.needsUpdate = true; } }

/** Material de folha com a textura que a própria biblioteca gerou (mesmo shader, mesma luz; só a silhueta muda). */
export function folhaNativa(M, t) {
  const tex = new THREE.DataTexture(t.rgba, t.largura, t.altura);
  tex.colorSpace = t.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; tex.flipY = !!t.flipY;
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4; tex.needsUpdate = true;
  const m = M.folhas.clone(); m.map = tex; m.userData = {};
  M.folhasNativas.add(m);
  aplicarFolha(M, m);
  m.liberar = () => { tex.dispose(); m.dispose(); M.folhasNativas.delete(m); };
  return m;
}

export { FORMAS };
