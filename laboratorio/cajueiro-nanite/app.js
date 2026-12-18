// Página do cajueiro: WebGPURenderer (three 0.187). Com backend WebGPU, as malhas vão pelo MeshletDrawingPipeline
// (recorte por frustum e oclusão e LOD por cluster na GPU); sem WebGPU, o próprio renderer cai para WebGL2 e
// desenha do jeito comum.
import * as THREE from 'three/webgpu';
import { attribute, materialColor, mx_worley_noise_float, positionLocal, normalLocal, smoothstep, mix, vec3, float } from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = id => document.getElementById(id);
const S = { seed: 1000, meshlets: true, clusters: false, sombras: true, asset: null, objetos: [], vista: 'frente' };
let renderer, cena, camera, controles, sol, pipeComum = null, pipeMeshlet = null, pipeDebug = null, MeshletDrawingPipeline = null;
let matCasca, matFolha, chao;
const worker = new Worker(new URL('./gerador/worker.js', import.meta.url), { type: 'module' });
let pedido = 0;
const quadros = [];

function estado(t) { $('estado').textContent = t || ''; }

async function iniciar() {
  renderer = new THREE.WebGPURenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance', forceWebGL: new URLSearchParams(location.search).has('webgl') });
  await renderer.init();
  S.webgpu = !!(renderer.backend && renderer.backend.isWebGPUBackend);
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  pipeComum = renderer.drawingPipeline;
  if (S.webgpu) {
    ({ MeshletDrawingPipeline } = await import('three/addons/pipelines/MeshletDrawingPipeline.js'));
    pipeMeshlet = new MeshletDrawingPipeline({ lodThreshold: 1, occlusionCulling: true });
    renderer.drawingPipeline = pipeMeshlet;
  } else {
    S.meshlets = false; $('meshlets').classList.remove('ativo'); $('meshlets').disabled = true; $('clusters').disabled = true;
  }

  cena = new THREE.Scene();
  const ceu = new THREE.Color('#c9d3d0');
  cena.background = ceu;
  cena.fog = new THREE.Fog(ceu, 60, 260);
  camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 600);
  controles = new OrbitControls(camera, renderer.domElement);
  controles.enableDamping = true;

  cena.add(new THREE.HemisphereLight('#e8f0f2', '#6b5a48', 1.25));
  sol = new THREE.DirectionalLight('#fff1dc', 2.6);
  sol.position.set(9, 16, 11); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 });
  sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.03;
  cena.add(sol, sol.target);

  // casca: cor por vértice (cinza velho → marrom-alaranjado jovem) + manchas claras de líquen (Worley)
  matCasca = new THREE.MeshStandardNodeMaterial({ roughness: 0.92, metalness: 0, side: THREE.FrontSide });
  const w = mx_worley_noise_float(positionLocal.mul(14.0));
  const liquen = smoothstep(float(0.16), float(0.07), w).mul(smoothstep(float(-0.2), float(0.6), normalLocal.y)).mul(0.75);
  matCasca.colorNode = mix(attribute('color').rgb, vec3(0.55, 0.57, 0.5), liquen);
  // folha: lustrosa, cor por vértice (adulta, clara na ponta, nova avermelhada, velha amarelada)
  matFolha = new THREE.MeshStandardNodeMaterial({ roughness: 0.38, metalness: 0, side: THREE.FrontSide });
  matFolha.colorNode = materialColor.mul(attribute('color').rgb);

  chao = criarChao();
  cena.add(chao);

  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
  ligarUI();
  await gerar(true);
  renderer.setAnimationLoop(quadro);
}

function criarChao() {
  // areia clara com a camada de folhas secas (salmão) que termina na projeção da copa, como na IMG_5933
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d');
  g.fillStyle = '#b9ab98'; g.fillRect(0, 0, n, n);
  const img = g.getImageData(0, 0, n, n), d = img.data;
  let s = 12345; const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < n * n; i++) { const v = (r() - 0.5) * 22; d[i * 4] += v; d[i * 4 + 1] += v; d[i * 4 + 2] += v; }
  g.putImageData(img, 0, 0);
  c.desenharSerrapilheira = (raio) => {
    // raio em metros; o disco tem 60 m de lado
    const px = m => (m / 60) * n + n / 2;
    for (let k = 0; k < 26000; k++) {
      const a = r() * Math.PI * 2, rr = raio * Math.sqrt(r()) * (1 + 0.06 * Math.sin(a * 7) + 0.05 * Math.sin(a * 13));
      const x = px(Math.cos(a) * rr), y = px(Math.sin(a) * rr), t = r();
      g.fillStyle = t < 0.4 ? '#7b5c55' : t < 0.75 ? '#a9867a' : t < 0.93 ? '#c9a497' : '#3a2925';
      g.beginPath(); g.ellipse(x, y, 2.2 + r() * 2.5, 1.2 + r() * 1.4, r() * 3.14, 0, Math.PI * 2); g.fill();
    }
  };
  c.desenharSerrapilheira(6.5);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.CircleGeometry(30, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardNodeMaterial({ map: tex, roughness: 1, metalness: 0 }));
  m.receiveShadow = true; m.userData.canvas = c; m.userData.tex = tex;
  return m;
}

function ajustes() {
  return {
    controle: { seed: S.seed, altura: +$('altura').value, raioCopa: +$('raio').value },
    // sem WebGPU (celular), folha com menos estações: ~metade dos triângulos
    folhas: { porRoseta: [Math.max(3, +$('folhas').value - 1), +$('folhas').value + 1], comprimento: +$('tam').value / 100, resolucao: S.webgpu ? 1 : 0 },
    _tort: +$('tort').value,
  };
}

function pedirGeracao(a) {
  const id = ++pedido;
  const t = { ...a }; const tort = t._tort; delete t._tort;
  // tortuosidade escala todos os níveis
  t.ramificacao = [
    { ordem: 1, passo: 0.24, tortuosidade: 0.55 * tort, zigue: 0.35 * tort, peso: 0.55, foto: 0.0 },
    { ordem: 2, passo: 0.18, porMetro: 2.3, angulo: [35, 68], comprimento: [0.45, 0.75], tortuosidade: 0.6 * tort, zigue: 0.5 * tort, peso: 0.25, foto: 0.15 },
    { ordem: 3, passo: 0.12, porMetro: 4.0, angulo: [30, 60], comprimento: [0.35, 0.65], tortuosidade: 0.6 * tort, zigue: 0.7 * tort, peso: 0.1, foto: 0.35 },
    { ordem: 4, passo: 0.08, porMetro: 5.5, angulo: [25, 48], comprimento: [0.35, 0.7], tortuosidade: 0.5 * tort, zigue: 0.8 * tort, peso: 0.05, foto: 0.5 },
  ];
  return new Promise((ok, erro) => {
    const t0 = performance.now();
    const f = (ev) => { if (ev.data.id !== id) return; worker.removeEventListener('message', f); ev.data.ok ? ok({ asset: ev.data.asset, ida: performance.now() - t0 }) : erro(new Error(ev.data.erro)); };
    worker.addEventListener('message', f);
    worker.postMessage({ id, ajustes: t });
  });
}

function geometria(m) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(m.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(m.normal, 3));
  g.setAttribute('color', new THREE.BufferAttribute(m.color, 3));
  g.setIndex(new THREE.BufferAttribute(m.index, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

async function gerar(enquadrar) {
  estado('Gerando…');
  const ajs = ajustes();
  let r;
  try { r = await pedirGeracao(ajs); } catch (e) { estado('Erro: ' + e.message.split('\n')[0]); console.error(e); return; }
  for (const o of S.objetos) { cena.remove(o); o.geometry.dispose(); o.dispose?.(); }
  S.objetos = [];
  const a = r.asset; S.asset = a; S.ida = r.ida;
  const madeira = new THREE.Mesh(geometria(a.madeira), matCasca);
  madeira.name = 'madeira'; madeira.castShadow = madeira.receiveShadow = true;
  S.objetos.push(madeira);
  a.variacoes.forEach((v, i) => {
    const mats = a.instancias[i], n = mats.length / 16; if (!n) return;
    const im = new THREE.InstancedMesh(geometria(v), matFolha, n);
    im.instanceMatrix.array.set(mats); im.instanceMatrix.needsUpdate = true;
    im.name = 'rosetas_' + i; im.castShadow = im.receiveShadow = true; im.computeBoundingSphere();
    S.objetos.push(im);
  });
  for (const o of S.objetos) cena.add(o);
  // caixa da árvore (madeira + posições das rosetas)
  const caixa = new THREE.Box3().setFromBufferAttribute(madeira.geometry.attributes.position);
  for (const m of a.instancias) for (let k = 0; k < m.length; k += 16) caixa.expandByPoint(new THREE.Vector3(m[k + 12], m[k + 13] + 0.15, m[k + 14]));
  S.caixa = caixa;
  // serrapilheira acompanha o raio da copa
  const c = chao.userData.canvas, g = c.getContext('2d');
  g.fillStyle = '#b9ab98'; g.fillRect(0, 0, c.width, c.height); c.desenharSerrapilheira(Math.max(caixa.max.x - caixa.min.x, caixa.max.z - caixa.min.z) * 0.5);
  chao.userData.tex.needsUpdate = true;
  $('vSeed').textContent = S.seed;
  $('ceu').textContent = 'Nas fotos de baixo (IMG_5936/5937) aparece ~9% de céu.';
  if (enquadrar || S.vista === 'frente') vista('frente');
  conferirMateriais();
  estado('');
  hud();
}

/** Enquadra de frente com a árvore ocupando ~90% da tela (preferência do projeto). */
function vista(qual) {
  S.vista = qual;
  const b = S.caixa; if (!b) return;
  const c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
  if (qual === 'debaixo') {
    camera.fov = 60; camera.updateProjectionMatrix();
    camera.position.set(c.x + t.x * 0.2, 1.5, c.z + 0.01); controles.target.set(c.x + t.x * 0.2, 10, c.z);
    controles.update(); return;
  }
  camera.fov = 40; camera.updateProjectionMatrix();
  const v = THREE.MathUtils.degToRad(camera.fov) / 2, larg = qual === 'lado' ? t.z : t.x, prof = qual === 'lado' ? t.x : t.z;
  const dist = Math.max((t.y / 2) / Math.tan(v), (larg / 2) / (Math.tan(v) * camera.aspect)) / 0.9 + prof * 0.25;
  const dir = qual === 'lado' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
  controles.target.copy(c);
  camera.position.copy(c).addScaledVector(dir, dist);
  controles.update();
}

/** O pipeline de meshlets recusa sem aviso material de dois lados, cor por vértice etc.: confere e mostra. */
function conferirMateriais() {
  S.aceitos = null;
  if (!S.webgpu || !S.meshlets) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const p = renderer.drawingPipeline, cache = p && p._materials;
    if (!cache) return;
    const r = [matCasca, matFolha].map(m => cache.get(m)?.supported);
    S.aceitos = r.every(Boolean) ? 'casca ✓ folha ✓' : `casca ${r[0] ? '✓' : '✗'} folha ${r[1] ? '✓' : '✗'}`;
    hud();
  }));
}

function trocarPipeline() {
  if (!S.webgpu) return;
  if (!S.meshlets) renderer.drawingPipeline = pipeComum;
  else if (S.clusters) { pipeDebug ??= new MeshletDrawingPipeline({ lodThreshold: 1, occlusionCulling: true, debug: true }); renderer.drawingPipeline = pipeDebug; }
  else renderer.drawingPipeline = pipeMeshlet;
  conferirMateriais();
}

/** Fração de céu vista de baixo: 4 posições sob a copa, câmera apontada para cima, 60° de abertura. */
async function medirCeu() {
  if (!S.caixa) return null;
  estado('Medindo o céu visto de baixo…');
  const rt = new THREE.RenderTarget(384, 512, { type: THREE.UnsignedByteType });
  const cam = new THREE.PerspectiveCamera(60, 384 / 512, 0.05, 100);
  const fundoAntes = cena.background, neblina = cena.fog;
  cena.background = new THREE.Color(1, 0, 1); cena.fog = null; chao.visible = false;
  const c = S.caixa.getCenter(new THREE.Vector3()), raio = Math.min(S.caixa.max.x - S.caixa.min.x, S.caixa.max.z - S.caixa.min.z) * 0.5;
  const fr = [];
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + 0.4, rr = raio * 0.35;
    cam.position.set(c.x + Math.cos(a) * rr, 1.5, c.z + Math.sin(a) * rr);
    cam.up.set(0, 0, 1); cam.lookAt(cam.position.x, 20, cam.position.z);
    renderer.setRenderTarget(rt); renderer.render(cena, cam); renderer.setRenderTarget(null);
    const px = await renderer.readRenderTargetPixelsAsync(rt, 0, 0, 384, 512);
    let ceu = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 200 && px[i + 1] < 60 && px[i + 2] > 200) ceu++;
    fr.push(ceu / (px.length / 4));
  }
  cena.background = fundoAntes; cena.fog = neblina; chao.visible = true; rt.dispose();
  const media = fr.reduce((s, v) => s + v, 0) / fr.length;
  S.ceu = { media, pontos: fr };
  $('ceu').textContent = `Céu visto de baixo: ${(media * 100).toFixed(1)}% (4 pontos: ${fr.map(v => (v * 100).toFixed(1)).join(', ')}). Fotos IMG_5936/5937: 8,5–8,9%.`;
  estado('');
  return S.ceu;
}

const fmt = (v, d = 0) => v == null || Number.isNaN(v) ? '—' : Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });
function hud() {
  const a = S.asset; if (!a) return;
  const m = a.meta, ms = quadros.length ? [...quadros].sort((x, y) => x - y) : [];
  const p50 = ms.length ? ms[Math.floor(ms.length * 0.5)] : null, p95 = ms.length ? ms[Math.floor(ms.length * 0.95)] : null;
  const info = S.webgpu && S.meshlets ? renderer.drawingPipeline?.info : null;
  const L = [
    ['Motor', S.webgpu ? 'WebGPU' : 'WebGL2 (sem WebGPU)'],
    ['Desenho', S.webgpu && S.meshlets ? (S.clusters ? 'meshlets (clusters)' : 'meshlets') : 'comum'],
    ['Materiais no pipeline', S.aceitos ?? '—', true],
    ['Folhas', fmt(m.folhas)],
    ['Rosetas (instâncias)', fmt(m.rosetas)],
    ['Variações de roseta', fmt(a.variacoes.length), true],
    ['Triângulos, madeira', fmt(m.triMadeira)],
    ['Triângulos, folhas', fmt(m.triFolhas)],
    ['Triângulos guardados', fmt(m.triMadeira + m.triRosetaUnicas), true],
    ['Geração (worker)', fmt(m.ms.total) + ' ms'],
    ['Ida e volta', fmt(S.ida) + ' ms', true],
    ['Quadro p50 / p95', p50 == null ? '—' : `${fmt(p50, 1)} / ${fmt(p95, 1)} ms`],
    ['Clusters desenhados', info ? fmt(info.clusters) : '—', true],
    ['Triângulos desenhados', info ? fmt(info.triangles) : '—'],
    ['Altura da forquilha', fmt(m.alturaForquilha, 2) + ' m', true],
    ['Raio do tronco', fmt(m.raioTronco * 100, 1) + ' cm', true],
  ];
  $('tab').innerHTML = L.map(([k, v, extra]) => `<tr${extra ? ' class="extra"' : ''}><td>${k}</td><td>${v}</td></tr>`).join('');
}

let ultimo = 0, hudT = 0;
function quadro(t) {
  if (ultimo) { quadros.push(t - ultimo); if (quadros.length > 120) quadros.shift(); }
  ultimo = t;
  controles.update();
  renderer.render(cena, camera);
  if (t - hudT > 500) { hudT = t; hud(); }
}

function ligarUI() {
  const ecoar = () => { $('vAltura').textContent = $('altura').value; $('vRaio').textContent = $('raio').value; $('vTort').textContent = $('tort').value; $('vFolhas').textContent = $('folhas').value; $('vTam').textContent = $('tam').value; };
  ecoar();
  let espera;
  for (const id of ['altura', 'raio', 'tort', 'folhas', 'tam']) $(id).addEventListener('input', () => { ecoar(); clearTimeout(espera); espera = setTimeout(() => gerar(false), 250); });
  $('proxima').onclick = () => { S.seed++; gerar(false); };
  $('anterior').onclick = () => { S.seed = Math.max(1, S.seed - 1); gerar(false); };
  const alternar = (id, chave, f) => $(id).onclick = () => { S[chave] = !S[chave]; $(id).classList.toggle('ativo', S[chave]); f(); };
  alternar('meshlets', 'meshlets', trocarPipeline);
  alternar('clusters', 'clusters', () => { if (S.clusters && !S.meshlets) { S.meshlets = true; $('meshlets').classList.add('ativo'); } trocarPipeline(); });
  alternar('sombras', 'sombras', () => { sol.castShadow = S.sombras; });
  $('frente').onclick = () => vista('frente');
  $('lado').onclick = () => vista('lado');
  $('debaixo').onclick = () => vista('debaixo');
  $('medirCeu').onclick = () => medirCeu();
  $('hud').onclick = () => $('hud').classList.toggle('aberto');
}

window.__caju = { S, gerar, vista, medirCeu, get renderer() { return renderer; }, get cena() { return cena; }, get camera() { return camera; } };
iniciar().catch(e => { estado('Erro ao iniciar: ' + e.message); console.error(e); });
