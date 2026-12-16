// Floresta de N exemplares do mesmo espécime, em três modos comparáveis:
//  individual — um Mesh por parte por árvore (referência sem instancing)
//  instancing — um InstancedMesh por parte, sempre no LOD0
//  lod        — InstancedMesh por parte e por LOD + impostores (como as faixas de distância do jogo), escolha na CPU
//  meshlets   — (WebGPU) InstancedMesh no LOD0 entregue ao MeshletDrawingPipeline: recorte e LOD por cluster na GPU
import * as THREE from 'three';

/** Posições em grade com jitter, rotação e escala aleatórias; determinístico. */
export function distribuir(n, espacamento, seed = 1) {
  let s = seed >>> 0 || 1; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const lado = Math.ceil(Math.sqrt(n)), out = [];
  for (let i = 0; i < n; i++) {
    const gx = i % lado, gz = Math.floor(i / lado);
    const x = (gx - (lado - 1) / 2) * espacamento + (r() - 0.5) * espacamento * 0.6, z = (gz - (lado - 1) / 2) * espacamento + (r() - 0.5) * espacamento * 0.6;
    out.push({ x, z, rot: r() * Math.PI * 2, esc: 0.85 + r() * 0.3 });
  }
  return { pos: out, raio: (lado * espacamento) / 2 };
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
function matriz(p, alvo = _m) { _q.setFromAxisAngle(_y, p.rot); _v.set(p.x, 0, p.z); _s.setScalar(p.esc); return alvo.compose(_v, _q, _s); }

// ------------------------------------------------------------------------------------------------------------
// Impostor: 8 vistas em volta (com a mesma luz da cena) num atlas; billboard cilíndrico escolhe a vista pelo azimute.
// ------------------------------------------------------------------------------------------------------------
export function assarImpostor(renderer, cena, grupo, { vistas = 8, lado = 256 } = {}) {
  // centrado no eixo vertical da árvore (x = z = 0), não no centro da caixa: assim todas as vistas coincidem com o
  // billboard, que gira em torno da origem da instância
  const caixa = new THREE.Box3().setFromObject(grupo), tam = caixa.getSize(new THREE.Vector3());
  const Rmax = Math.max(Math.hypot(caixa.min.x, caixa.min.z), Math.hypot(caixa.max.x, caixa.min.z), Math.hypot(caixa.min.x, caixa.max.z), Math.hypot(caixa.max.x, caixa.max.z));
  const centro = new THREE.Vector3(0, (caixa.min.y + caixa.max.y) / 2, 0);
  const L = Rmax * 2 * 1.02, H = tam.y * 1.02;
  // meia precisão guarda o brilho acima de 1 antes do tom; sem a extensão (alguns celulares), cai para 8 bits
  const gl = renderer.getContext(), meia = !!(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'));
  const alvo = new THREE.WebGLRenderTarget(lado * vistas, lado, { samples: 4, type: meia ? THREE.HalfFloatType : THREE.UnsignedByteType });
  alvo.texture.colorSpace = THREE.LinearSRGBColorSpace; // linear: o tom e o espaço de cor são aplicados ao desenhar o impostor
  const cam = new THREE.OrthographicCamera(-L / 2, L / 2, H / 2, -H / 2, 0.01, L * 4);
  const cenaI = new THREE.Scene();
  for (const l of cena.children) if (l.isLight) cenaI.add(l.clone());
  const pai = grupo.parent; cenaI.add(grupo);
  const fundo = cena.background, nevoa = cena.fog;
  const antes = renderer.getRenderTarget(), corLimpa = renderer.getClearColor(new THREE.Color()), alfaLimpa = renderer.getClearAlpha();
  alvo.scissorTest = false; alvo.viewport.set(0, 0, lado * vistas, lado);
  renderer.setRenderTarget(alvo); renderer.setClearColor(0x000000, 0); renderer.clear();
  const sombras = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false;
  for (let i = 0; i < vistas; i++) {
    const a = (i / vistas) * Math.PI * 2;
    cam.position.set(centro.x + Math.sin(a) * L * 2, centro.y, centro.z + Math.cos(a) * L * 2); cam.lookAt(centro);
    // viewport e tesoura no próprio alvo (em pixels do alvo, sem a razão de pixels da tela)
    alvo.viewport.set(i * lado, 0, lado, lado); alvo.scissor.set(i * lado, 0, lado, lado); alvo.scissorTest = true;
    renderer.setRenderTarget(alvo);
    renderer.render(cenaI, cam);
  }
  alvo.scissorTest = false; alvo.viewport.set(0, 0, lado * vistas, lado);
  renderer.shadowMap.enabled = sombras;
  renderer.setRenderTarget(antes); renderer.setClearColor(corLimpa, alfaLimpa);
  if (pai) pai.add(grupo);
  cena.background = fundo; cena.fog = nevoa;
  const mat = new THREE.ShaderMaterial({
    uniforms: { atlas: { value: alvo.texture }, vistas: { value: vistas }, fogColor: { value: new THREE.Color() }, fogNear: { value: 1 }, fogFar: { value: 1000 } },
    fog: true, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide,
    vertexShader: `
      uniform float vistas; varying vec2 vUv; varying float vFog;
      void main(){
        vec3 o = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float esc = length(instanceMatrix[0].xyz);
        vec3 paraCam = cameraPosition - o; paraCam.y = 0.0;
        vec3 dir = normalize(paraCam + vec3(1e-5, 0.0, 0.0));
        vec3 direita = normalize(cross(vec3(0.0, 1.0, 0.0), dir));
        vec3 p = o + direita * position.x * esc + vec3(0.0, position.y * esc, 0.0);
        // azimute da câmera no espaço da árvore (desconta a rotação da instância) → qual das vistas assadas usar
        vec3 local = inverse(mat3(instanceMatrix)) * dir;
        float az = atan(local.x, local.z); if (az < 0.0) az += 6.2831853;
        float f = mod(floor(az / 6.2831853 * vistas + 0.5), vistas);
        vUv = vec2((f + uv.x) / vistas, uv.y);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        vFog = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D atlas; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying vec2 vUv; varying float vFog;
      void main(){
        vec4 c = texture2D(atlas, vUv);
        if (c.a < 0.5) discard;
        gl_FragColor = vec4(c.rgb / max(c.a, 1e-3), 1.0);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(fogNear, fogFar, vFog));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  // quad com base no chão: largura L, altura H, ancorado em (centro.x, mn.y)
  const geo = new THREE.PlaneGeometry(L, H); geo.translate(0, caixa.min.y + H / 2, 0);
  return { material: mat, geometria: geo, alvo, L, H, meiaPrecisao: meia };
}

// O MeshletDrawingPipeline (three 0.187) só aceita material de um lado, sem cores por vértice, sem alphaToCoverage e
// sem transparência; o resto ele devolve ao pipeline comum, sem avisar. Para a floresta de meshlets usamos cópias
// compatíveis: a cor média dos vértices vai para material.color, e as folhas (cartões de dois lados) ganham as faces
// de trás como triângulos próprios, com a normal invertida.
const cacheMeshlet = new WeakMap();
function compativelMeshlet(m) {
  let c = cacheMeshlet.get(m.geometry);
  if (c && c.base === m.material) return c;
  const g0 = m.geometry, mat = m.material.clone();
  mat.vertexColors = false; mat.alphaToCoverage = false; mat.transparent = false; mat.alphaHash = false;
  const cor = g0.getAttribute('color');
  if (cor) {
    let r = 0, gg = 0, b = 0; const k = cor.itemSize;
    for (let i = 0; i < cor.count; i++) { r += cor.array[i * k]; gg += cor.array[i * k + 1]; b += cor.array[i * k + 2]; }
    mat.color.multiply(new THREE.Color(r / cor.count, gg / cor.count, b / cor.count));
  }
  let geo = g0;
  if (m.material.side !== THREE.FrontSide) {
    mat.side = THREE.FrontSide;
    geo = new THREE.BufferGeometry(); const nv = g0.getAttribute('position').count;
    for (const [nome, a] of Object.entries(g0.attributes)) {
      const arr = new a.array.constructor(a.array.length * 2); arr.set(a.array); arr.set(a.array, a.array.length);
      if (nome === 'normal') for (let i = a.array.length; i < arr.length; i++) arr[i] = -arr[i];
      geo.setAttribute(nome, new THREE.BufferAttribute(arr, a.itemSize, a.normalized));
    }
    const ix = g0.index.array, nx = new Uint32Array(ix.length * 2); nx.set(ix);
    for (let t = 0; t < ix.length; t += 3) { nx[ix.length + t] = ix[t] + nv; nx[ix.length + t + 1] = ix[t + 2] + nv; nx[ix.length + t + 2] = ix[t + 1] + nv; }
    geo.setIndex(new THREE.BufferAttribute(nx, 1)); geo.computeBoundingSphere(); geo.computeBoundingBox();
  }
  c = { base: m.material, geo, mat }; cacheMeshlet.set(m.geometry, c);
  return c;
}

export class Floresta {
  constructor(ctx) { this.ctx = ctx; this.grupo = new THREE.Group(); this.grupo.name = 'floresta'; ctx.cena.add(this.grupo); this.objs = []; this.stats = {}; }

  limpar() {
    for (const o of this.objs) { this.grupo.remove(o); if (o.isInstancedMesh) o.dispose(); }
    this.objs = []; this.lods = null; this.imp = null; this.pos = null; this.modo = null; this.stats = {};
  }

  /** Monta a floresta. `niveis` = saída de montar() (grupos por LOD). */
  construir(niveis, n, modo, { altura, largura, impostor = null } = {}) {
    this.limpar();
    const esp = Math.max(largura * 1.05, altura * 0.4);
    const { pos, raio } = distribuir(n, esp, 77);
    this.pos = pos; this.raio = raio; this.modo = modo; this.altura = altura;
    const lod0 = niveis[0];
    if (modo === 'individual') {
      for (const p of pos) {
        const g = lod0.grupo.clone(); g.visible = true; matriz(p).decompose(g.position, g.quaternion, g.scale);
        g.matrixAutoUpdate = false; g.updateMatrix(); this.grupo.add(g); this.objs.push(g);
      }
    } else if (modo === 'instancing' || modo === 'meshlets') {
      for (const m of lod0.grupo.children) {
        const { geo, mat } = modo === 'meshlets' ? compativelMeshlet(m) : { geo: m.geometry, mat: m.material };
        const im = new THREE.InstancedMesh(geo, mat, n);
        pos.forEach((p, i) => im.setMatrixAt(i, matriz(p)));
        im.castShadow = true; im.receiveShadow = true; im.name = m.name + '_inst';
        im.computeBoundingSphere(); this.grupo.add(im); this.objs.push(im);
      }
    } else { // lod
      this.lods = niveis.map((nv, li) => nv.grupo.children.map(m => {
        const im = new THREE.InstancedMesh(m.geometry, m.material, n); im.count = 0; im.frustumCulled = false;
        im.castShadow = li < 2; im.receiveShadow = true; im.name = m.name + '_inst';
        this.grupo.add(im); this.objs.push(im); return im;
      }));
      if (impostor) {
        const im = new THREE.InstancedMesh(impostor.geometria, impostor.material, n); im.count = 0; im.frustumCulled = false; im.name = 'impostor_inst';
        this.grupo.add(im); this.objs.push(im); this.imp = im;
      }
      this.matrizes = pos.map(p => matriz(p, new THREE.Matrix4()));
      this.esferas = pos.map(p => new THREE.Sphere(new THREE.Vector3(p.x, altura * 0.5 * p.esc, p.z), Math.max(altura, largura) * 0.6 * p.esc));
      this.distancias = this.distancias || [2.5, 6, 14];
    }
    this.stats = { n, modo };
    return { raio };
  }

  /** Escolha de LOD por instância (CPU): recorte por frustum + faixas de distância em múltiplos da altura. */
  atualizar(camera) {
    if (this.modo !== 'lod') return;
    const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const H = this.altura, [d0, d1, d2] = this.distancias.map(d => d * H), c = [0, 0, 0, 0];
    const conta = this.lods.map(() => 0); let ci = 0;
    const cp = camera.position;
    for (let i = 0; i < this.pos.length; i++) {
      if (!fr.intersectsSphere(this.esferas[i])) continue;
      const p = this.pos[i], d = Math.hypot(p.x - cp.x, H * 0.5 - cp.y, p.z - cp.z);
      let nivel = d < d0 ? 0 : d < d1 ? 1 : d < d2 ? 2 : 3;
      if (nivel >= this.lods.length && !this.imp) nivel = this.lods.length - 1;
      if (nivel === 3 && this.imp) { this.imp.setMatrixAt(ci++, this.matrizes[i]); c[3]++; continue; }
      nivel = Math.min(nivel, this.lods.length - 1);
      const k = conta[nivel]++;
      for (const im of this.lods[nivel]) im.setMatrixAt(k, this.matrizes[i]);
      c[nivel]++;
    }
    this.lods.forEach((ims, li) => { for (const im of ims) { im.count = conta[li]; im.instanceMatrix.needsUpdate = true; } });
    if (this.imp) { this.imp.count = ci; this.imp.instanceMatrix.needsUpdate = true; this.imp.material.uniforms.fogColor.value.copy(this.ctx.cena.fog.color); this.imp.material.uniforms.fogNear.value = this.ctx.cena.fog.near; this.imp.material.uniforms.fogFar.value = this.ctx.cena.fog.far; }
    this.stats.porNivel = c;
  }

  /** Triângulos submetidos por quadro segundo a distribuição atual (contagem exata, sem sombra). */
  triangulosEsperados(niveis) {
    if (!this.pos || !this.objs.length) return niveis[0].triangulos;
    if (this.modo !== 'lod') return niveis[0].triangulos * this.pos.length;
    const c = this.stats.porNivel || [0, 0, 0, 0];
    return c[0] * niveis[0].triangulos + c[1] * (niveis[1]?.triangulos || 0) + c[2] * (niveis[2]?.triangulos || 0) + c[3] * 2;
  }
}
