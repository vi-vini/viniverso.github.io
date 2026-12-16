// Laboratório de vegetação procedural do Viniverso — página principal.
// Geração (Web Workers, formato comum) separada da renderização (cena comum, materiais comuns, LOD, instancing).
import * as THREE from 'three';
import { criarCena } from './nucleo/cena.js';
import { criarMateriais, definirWireframe } from './nucleo/materiais.js';
import { GERADORES, CENARIOS, catalogo, gerar } from './nucleo/geradores.js';
import { montar, liberar, lodsGenericos, meshlets, linhasEsqueleto, bytesGeo, PARTES, ROTULO } from './nucleo/especime.js';
import { Floresta, assarImpostor } from './nucleo/floresta.js';
import { Medidor, infoDispositivo, gpuDeSoftware, percentil } from './nucleo/medicao.js';
import { ESPECIES, PADRAO } from './gerador/especies.js';

const $ = id => document.getElementById(id);
const fmt = (v, d = 1) => (v == null || !Number.isFinite(v) ? '—' : v >= 1e6 ? (v / 1e6).toFixed(2) + ' M' : v >= 1e4 ? (v / 1e3).toFixed(1) + ' mil' : (+v).toFixed(d));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const aviso = (txt, ms = 2600) => { const e = $('estado'); e.textContent = txt; e.style.display = txt ? 'block' : 'none'; clearTimeout(aviso.t); if (txt && ms) aviso.t = setTimeout(() => (e.style.display = 'none'), ms); };

const CONTROLES = [
  { id: 'seed', g: 'Forma', r: 'Seed determinística', min: 0, max: 99999, p: 1, v: 734, int: true },
  { id: 'altura', g: 'Forma', r: 'Altura (m) · 0 = nativa', min: 0, max: 40, p: 0.5, v: 0 },
  { id: 'espessura', g: 'Forma', r: 'Espessura do tronco ×', min: 0.3, max: 3, p: 0.05, v: 1 },
  { id: 'ramos', g: 'Forma', r: 'Número de ramificações ×', min: 0.2, max: 3, p: 0.05, v: 1 },
  { id: 'profundidade', g: 'Forma', r: 'Profundidade (Δ níveis)', min: -3, max: 3, p: 1, v: 0, int: true },
  { id: 'tortuosidade', g: 'Forma', r: 'Tortuosidade ×', min: 0, max: 3, p: 0.05, v: 1 },
  { id: 'curvatura', g: 'Forma', r: 'Curvatura (− pende · + sobe)', min: -1, max: 1, p: 0.05, v: 0 },
  { id: 'angulo', g: 'Forma', r: 'Ângulo dos galhos ×', min: 0.4, max: 1.8, p: 0.02, v: 1 },
  { id: 'distribuicao', g: 'Forma', r: 'Distribuição (base ↔ topo)', min: -1, max: 1, p: 0.05, v: 0 },
  { id: 'espessuraGalhos', g: 'Forma', r: 'Espessura dos galhos ×', min: 0.4, max: 2.5, p: 0.05, v: 1 },
  { id: 'raizesQuantidade', g: 'Raízes', r: 'Quantidade ×', min: 0, max: 3, p: 0.05, v: 1 },
  { id: 'raizesComprimento', g: 'Raízes', r: 'Crescimento ×', min: 0.2, max: 3, p: 0.05, v: 1 },
  { id: 'folhasDensidade', g: 'Folhagem', r: 'Densidade ×', min: 0, max: 3, p: 0.05, v: 1 },
  { id: 'folhasDistribuicao', g: 'Folhagem', r: 'Distribuição (pontas ↔ ramos)', min: -1, max: 1, p: 0.05, v: 0 },
  { id: 'resolucao', g: 'Malha e LOD', r: 'Resolução geométrica ×', min: 0.2, max: 2, p: 0.05, v: 1 },
];

const S = {
  gerador: 'viniverso', especie: 'mangue-vermelho', ajustes: Object.fromEntries(CONTROLES.map(c => [c.id, c.v])), extras: {},
  partes: Object.fromEntries(PARTES.map(k => [k, true])), vista: 'pbr', lodVisivel: 0, lodOrigem: 'auto', fixarCamera: false,
  n: 1, modo: 'instancing', sombras: true, escalaRender: 1, asset: null, niveis: null, cenario: null, comparacao: null,
};

let ctx, mats, med, floresta, info = {};
const extrasCena = { esqueleto: null, meshlets: null, rotulos: [] };

// ------------------------------------------------------------------------------------------------------------
// Painel
// ------------------------------------------------------------------------------------------------------------
function secao(titulo, aberta = false) { const d = document.createElement('details'); d.open = aberta; d.innerHTML = `<summary>${titulo}</summary>`; $('controles').append(d); return d; }
function deslizante(pai, c, aoMudar) {
  const div = document.createElement('div'); div.className = 'linha'; div.dataset.id = c.id;
  div.innerHTML = `<label for="c_${c.id}">${c.r}</label><output id="o_${c.id}"></output><input type="range" id="c_${c.id}" min="${c.min}" max="${c.max}" step="${c.p}">`;
  pai.append(div);
  const inp = div.querySelector('input'), out = div.querySelector('output');
  const mostrar = () => { out.textContent = c.id === 'altura' && +inp.value === 0 ? 'nativa' : (+inp.value).toFixed(c.int ? 0 : c.p < 0.05 ? 2 : 2).replace(/\.00$/, ''); };
  inp.value = S.ajustes[c.id] ?? c.v; mostrar();
  inp.addEventListener('input', () => { mostrar(); });
  inp.addEventListener('change', () => { aoMudar(+inp.value); });
  return { div, inp, mostrar };
}
function caixa(pai, rotulo, val, aoMudar) {
  const l = document.createElement('label'); l.className = 'check'; l.innerHTML = `<input type="checkbox"> ${rotulo}`;
  const i = l.querySelector('input'); i.checked = val; i.addEventListener('change', () => aoMudar(i.checked)); pai.append(l); return i;
}
function escolha(pai, rotulo, opcoes, val, aoMudar) {
  const w = document.createElement('div'); w.className = 'linha';
  w.innerHTML = `<label>${rotulo}</label><span></span><select style="grid-column:1/-1">${opcoes.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`;
  const s = w.querySelector('select'); s.value = val; s.addEventListener('change', () => aoMudar(s.value)); pai.append(w); return s;
}

const UI = {};
function construirPainel() {
  const grupos = {};
  for (const c of CONTROLES) {
    grupos[c.g] ||= secao(c.g, c.g === 'Forma');
    UI[c.id] = deslizante(grupos[c.g], c, v => { S.ajustes[c.id] = v; regenerar(); });
  }
  // extras do motor autoral
  const aut = secao('Motor autoral');
  UI.algoritmo = escolha(aut, 'Algoritmo do esqueleto', [['', 'do preset'], ['colonizacao', 'Colonização do espaço'], ['lsystem', 'L-system'], ['weberpenn', 'Weber–Penn (recursivo)']], '', v => { S.extras.algoritmo = v || undefined; regenerar(); });
  UI.modoMalha = escolha(aut, 'Malha das junções', [['', 'do preset'], ['tubos', 'Tubos PTF + colar'], ['hibrido', 'Híbrido: base fundida por SDF'], ['sdf', 'Tudo fundido (SDF + Marching Cubes)']], '', v => { S.extras.modoMalha = v || undefined; regenerar(); });
  UI.colar = deslizante(aut, { id: 'colar', r: 'Colar de inserção', min: 0, max: 1.5, p: 0.05, v: 0.6 }, v => { S.extras.colar = v; regenerar(); });
  UI.cipos = deslizante(aut, { id: 'cipos', r: 'Cipós ×', min: 0, max: 4, p: 0.25, v: 1 }, v => { S.extras.cipos = v; regenerar(); });
  const ls = document.createElement('div'); ls.innerHTML = '<p class="nota">Regras do L-system (editáveis; valem quando o algoritmo é L-system). Constantes: H altura, R raio do tronco, N ramos, A ângulo; rnd() é determinístico.</p><textarea id="regras" spellcheck="false"></textarea><div class="grade2"><input type="number" id="iter" min="1" max="12" aria-label="Iterações"><button class="botao" id="aplicarLS">Aplicar regras</button></div>';
  aut.append(ls);
  $('aplicarLS').onclick = () => { S.extras.algoritmo = 'lsystem'; UI.algoritmo.value = 'lsystem'; S.extras.lsystem = { regras: $('regras').value, iteracoes: +$('iter').value || 6 }; regenerar(); };
  UI.notaAut = document.createElement('p'); UI.notaAut.className = 'nota'; aut.append(UI.notaAut);

  const vis = secao('Visualização', true);
  const pc = document.createElement('div'); pc.className = 'grade2'; vis.append(pc);
  for (const k of PARTES) UI['p_' + k] = caixa(pc, ROTULO[k], true, v => { S.partes[k] = v; aplicarVisibilidade(); });
  UI.vista = escolha(vis, 'Modo de vista', [['pbr', 'PBR'], ['wire', 'Wireframe'], ['normais', 'Normais'], ['meshlets', 'Meshlets (64 tri)'], ['esqueleto', 'Esqueleto + PBR']], 'pbr', v => { S.vista = v; aplicarVista(); });
  UI.lod = escolha(vis, 'LOD exibido', [['0', 'LOD0'], ['1', 'LOD1'], ['2', 'LOD2'], ['3', 'Impostor']], '0', v => { S.lodVisivel = +v; aplicarVisibilidade(); });
  UI.lodOrigem = escolha(vis, 'Origem dos LODs', [['auto', 'Estrutural quando houver'], ['meshopt', 'Genérico (meshoptimizer) para todos']], 'auto', v => { S.lodOrigem = v; regenerar(); });
  caixa(vis, 'Fixar câmera ao trocar de gerador', false, v => (S.fixarCamera = v));
  const b = document.createElement('div'); b.className = 'grade2'; vis.append(b);
  const bEnq = document.createElement('button'); bEnq.className = 'botao'; bEnq.textContent = 'Enquadrar'; bEnq.onclick = () => enquadrar(); b.append(bEnq);
  const bCmp = document.createElement('button'); bCmp.className = 'botao'; bCmp.textContent = 'Lado a lado'; bCmp.onclick = () => compararLadoALado(); b.append(bCmp);
  const bLod = document.createElement('button'); bLod.className = 'botao'; bLod.textContent = 'Avaliar LODs'; bLod.onclick = () => avaliarLODs().then(mostrarTabela); b.append(bLod);

  const mat = secao('Materiais PBR');
  caixa(mat, 'Casca triplanar (independe do UV)', mats.config.triplanar, v => { mats.config.triplanar = v; mats.aplicar(); });
  caixa(mat, 'Texturas', true, v => { mats.config.usarTextura = v; mats.aplicar(); });
  caixa(mat, 'Cores uniformes por parte (ignora as cores dos geradores)', false, v => { mats.config.coresUniformes = v; mats.aplicar(); });
  for (const [k, r, a, z, p] of [['rugosidadeCasca', 'Rugosidade da casca', 0.3, 1, 0.01], ['normalCasca', 'Relevo da casca', 0, 3, 0.05], ['rugosidadeFolha', 'Rugosidade das folhas', 0.2, 1, 0.01], ['translucidez', 'Translucidez das folhas', 0, 2, 0.05]]) {
    S.ajustes[k] = mats.config[k];
    deslizante(mat, { id: k, r, min: a, max: z, p, v: mats.config[k] }, v => { mats.config[k] = v; mats.aplicar(); });
  }
  const cores = document.createElement('div'); cores.className = 'grade2';
  cores.innerHTML = '<label class="check">Tom da casca <input type="color" id="tintC" value="#ffffff"></label><label class="check">Tom das folhas <input type="color" id="tintF" value="#ffffff"></label>';
  mat.append(cores);
  $('tintC').oninput = e => { mats.config.tintCasca = e.target.value; mats.aplicar(); };
  $('tintF').oninput = e => { mats.config.tintFolha = e.target.value; mats.aplicar(); };
  caixa(mat, 'Sombras', true, v => { ctx.renderer.shadowMap.enabled = v; S.sombras = v; ctx.sol.castShadow = v; mats.lista.forEach(k => (mats[k].needsUpdate = true)); });

  const fl = secao('Floresta e instancing', false);
  UI.n = escolha(fl, 'Exemplares', [1, 10, 100, 1000, 10000].map(n => [n, n.toLocaleString('pt-BR')]), '1', v => { S.n = +v; montarFloresta(); });
  const modos = [['individual', 'Sem instancing (um objeto por árvore)'], ['instancing', 'GPU instancing (LOD0)'], ['lod', 'Instancing + LOD + impostor (CPU)']];
  if (ctx.webgpu) modos.push(['meshlets', 'Meshlets: recorte e LOD na GPU (WebGPU)']);
  UI.modo = escolha(fl, 'Modo', modos, S.modo, v => { S.modo = v; montarFloresta(); });
  UI.res = escolha(fl, 'Resolução de render', [['1', 'Nativa da tela'], ['0.75', '75%'], ['0.5', '50%'], ['720', '1280 × 720'], ['1080', '1920 × 1080']], '1', v => { S.escalaRender = v; aplicarResolucao(); });
  const fb = document.createElement('div'); fb.className = 'grade2'; fl.append(fb);
  const bb = document.createElement('button'); bb.className = 'botao forte'; bb.textContent = 'Rodar benchmark'; bb.onclick = () => benchmark(); fb.append(bb);
  const bg = document.createElement('button'); bg.className = 'botao'; bg.textContent = 'Comparar geradores'; bg.onclick = () => benchmarkGeradores(); fb.append(bg);
  fl.insertAdjacentHTML('beforeend', '<p class="nota">O benchmark percorre 1, 10, 100, 1.000 e 10.000 exemplares em cada modo, com câmera em órbita fixa. Em GPU emulada por software os tempos não valem como desempenho; contagens de triângulos e chamadas valem.</p>');

  const ex = secao('Exportar');
  const be = document.createElement('div'); be.className = 'grade2'; ex.append(be);
  const b1 = document.createElement('button'); b1.className = 'botao'; b1.textContent = 'GLB (LOD0)'; b1.onclick = () => exportarGLB(false); be.append(b1);
  const b2 = document.createElement('button'); b2.className = 'botao'; b2.textContent = 'GLB com LODs'; b2.onclick = () => exportarGLB(true); be.append(b2);
  const b3 = document.createElement('button'); b3.className = 'botao'; b3.textContent = 'Copiar parâmetros'; b3.onclick = () => copiar(JSON.stringify({ gerador: S.gerador, especie: S.especie, ajustes: S.ajustes, extras: S.extras }, null, 2)); be.append(b3);
  const b4 = document.createElement('button'); b4.className = 'botao'; b4.textContent = 'Copiar medições'; b4.onclick = () => copiar(JSON.stringify(ultimoRelatorio(), null, 2)); be.append(b4);
  UI.exportNota = document.createElement('p'); UI.exportNota.className = 'nota'; ex.append(UI.exportNota);

  const motor = secao('Motor de render');
  motor.insertAdjacentHTML('beforeend', `<p class="nota">Agora: <b>${esc(ctx.motor)}</b>, three ${esc(window.__motor.three)}. O jogo usa WebGL2 com three 0.170; o estudo de meshlets usa WebGPU com three 0.187.</p>`);
  const bm = document.createElement('a'); bm.className = 'botao'; bm.style.display = 'inline-block'; bm.style.textDecoration = 'none';
  bm.href = ctx.webgpu ? location.pathname + location.search.replace(/motor=webgpu&?/, '') : location.pathname + '#webgpu';
  bm.textContent = ctx.webgpu ? 'Voltar ao WebGL2 (three 0.170)' : 'Abrir em WebGPU (three 0.187)';
  bm.onclick = (e) => { e.preventDefault(); location.href = bm.href; setTimeout(() => location.reload(), 30); };
  motor.append(bm);

  const bp = document.createElement('button'); bp.className = 'botao'; bp.textContent = 'Ocultar painéis (H)'; bp.onclick = () => document.body.classList.toggle('semPaineis'); vis.append(bp);
  addEventListener('keydown', e => { if (e.key === 'h' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) document.body.classList.toggle('semPaineis'); });
  document.querySelector('#hud h2').onclick = () => $('hud').classList.toggle('aberto');
  $('abrir').onclick = () => { const p = $('painel'); const a = !p.classList.contains('aberto'); p.classList.toggle('aberto', a); $('abrir').setAttribute('aria-expanded', a); };
}

function atualizarDisponiveis() {
  const ctrl = new Set(info.controles || []);
  for (const c of CONTROLES) UI[c.id].div.classList.toggle('off', !ctrl.has(c.id));
  const aut = S.gerador === 'viniverso';
  for (const k of ['algoritmo', 'modoMalha']) UI[k].disabled = !aut;
  UI.colar.inp.disabled = UI.cipos.inp.disabled = !aut;
  $('regras').disabled = $('aplicarLS').disabled = !aut;
}

// ------------------------------------------------------------------------------------------------------------
// Geração e montagem
// ------------------------------------------------------------------------------------------------------------
let pedidoAtual = 0;
async function regenerar({ reenquadrar = false } = {}) {
  const meu = ++pedidoAtual;
  aviso(`Gerando ${S.especie} em ${info.nome || S.gerador}…`, 0);
  const aj = { ...S.ajustes };
  for (const k of ['rugosidadeCasca', 'normalCasca', 'rugosidadeFolha', 'translucidez']) delete aj[k];
  if (!aj.altura) delete aj.altura;
  if (S.gerador === 'viniverso') Object.assign(aj, S.extras);
  let asset;
  try {
    asset = await gerar(S.gerador, S.especie, aj, { lods: S.lodOrigem !== 'meshopt' });
  } catch (e) { if (meu === pedidoAtual) aviso('Erro no gerador: ' + String(e.message).split('\n')[0], 8000); console.error(e); return; }
  if (meu !== pedidoAtual) return;
  if (asset.lods.length < 3) await lodsGenericos(asset);
  trocarEspecime(asset);
  if (reenquadrar && !S.fixarCamera) enquadrar();
  aviso('');
  if (S.n > 1) montarFloresta();
  atualizarHUD(true);
}

function trocarEspecime(asset) {
  if (S.niveis) { for (const n of S.niveis) ctx.cena.remove(n.grupo); liberar(S.niveis); }
  if (S.impostor) { S.impostor.alvo.dispose(); S.impostor.material.dispose(); S.impostor.geometria.dispose(); S.impostor = null; }
  S.asset = asset;
  S.niveis = montar(asset, mats);
  for (const n of S.niveis) ctx.cena.add(n.grupo);
  const c = asset.meta.caixa, H = Math.max(0.05, c.mx[1]), W = Math.max(c.mx[0] - c.mn[0], c.mx[2] - c.mn[2]);
  S.H = H; S.W = W;
  ctx.ajustarEscala(H, Math.max(W, H) * 0.8);
  ctx.agua.visible = asset.meta.agua != null; if (ctx.agua.visible) ctx.agua.position.y = asset.meta.agua * (asset.meta.altura ? H / asset.meta.altura : 1);
  // impostor (WebGL2): assado a partir do LOD0 com a luz da cena
  if (!ctx.webgpu) { try { S.impostor = assarImpostor(ctx.renderer, ctx.cena, S.niveis[0].grupo, { vistas: 8, lado: 256 }); } catch (e) { console.warn('impostor', e); } }
  if (S.impostor) { const m = new THREE.InstancedMesh(S.impostor.geometria, S.impostor.material, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.name = 'impostor_unico'; S.niveis.push({ grupo: Object.assign(new THREE.Group(), { name: 'impostor' }), geos: {}, triangulos: 2, vertices: 4, origem: 'impostor' }); S.niveis[3].grupo.add(m); ctx.cena.add(S.niveis[3].grupo); }
  if (extrasCena.esqueleto) { ctx.cena.remove(extrasCena.esqueleto); extrasCena.esqueleto.geometry.dispose(); }
  extrasCena.esqueleto = linhasEsqueleto(asset.esqueleto);
  if (extrasCena.esqueleto) ctx.cena.add(extrasCena.esqueleto);
  if (extrasCena.meshlets) { ctx.cena.remove(extrasCena.meshlets); extrasCena.meshlets.traverse(o => o.geometry && o.geometry.dispose()); extrasCena.meshlets = null; }
  if (asset.meta.nota) UI.notaAut.textContent = asset.meta.nota;
  if (asset.gerador === 'viniverso' && !S.extras.lsystem) { const ls = { ...PADRAO.lsystem, ...((ESPECIES[asset.especie] || {}).lsystem || {}) }; $('regras').value = ls.regras.trim(); $('iter').value = ls.iteracoes; }
  aplicarVista(); aplicarVisibilidade();
}

function aplicarVisibilidade() {
  const soUm = S.n === 1 && !S.comparacao;
  (S.niveis || []).forEach((n, i) => { n.grupo.visible = soUm && i === Math.min(S.lodVisivel, S.niveis.length - 1); for (const m of n.grupo.children) if (m.userData.parte) m.visible = S.partes[m.userData.parte]; });
  if (extrasCena.esqueleto) extrasCena.esqueleto.visible = soUm && S.vista === 'esqueleto';
  if (extrasCena.meshlets) extrasCena.meshlets.visible = soUm && S.vista === 'meshlets';
  if (floresta) for (const o of floresta.objs) { const p = (o.name.match(/_(tronco|galhos|raizes|cipos|extras|folhas)_/) || [])[1]; if (p) o.visible = S.partes[p]; }
  if (soUm && S.vista === 'meshlets' && S.niveis) S.niveis.forEach(n => (n.grupo.visible = false));
}

let materialNormais;
const matOriginal = new WeakMap(); // fora do userData: clone() copia o userData por JSON e serializaria o material inteiro
async function aplicarVista() {
  definirWireframe(mats, S.vista === 'wire');
  materialNormais ||= new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
  for (const n of S.niveis || []) for (const m of n.grupo.children) if (m.userData.parte) { if (!matOriginal.has(m)) matOriginal.set(m, m.material); m.material = S.vista === 'normais' ? materialNormais : matOriginal.get(m); }
  if (S.vista === 'meshlets' && S.asset && !extrasCena.meshlets) {
    const g = new THREE.Group(); g.name = 'meshlets'; let total = 0, tri = 0;
    for (const k in S.asset.lods[0].partes) {
      const r = await meshlets(S.asset.lods[0].partes[k]); total += r.quantidade; tri += S.asset.lods[0].partes[k].index.length / 3;
      const m = new THREE.Mesh(r.geometria, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })); m.userData.parteMeshlet = k; g.add(m);
    }
    extrasCena.meshlets = g; ctx.cena.add(g);
    S.meshletInfo = { quantidade: total, triMedios: tri / Math.max(1, total) };
  }
  aplicarVisibilidade();
  atualizarHUD(true);
}

function enquadrar() {
  if (S.comparacao) {
    const A = areaLivre(), n = S.comparacao.itens.length, cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(n * (A.w / A.h) / 0.75)))), rows = Math.ceil(n / cols);
    ctx.camera.aspect = (A.w / cols) / (A.h / rows); ctx.camera.updateProjectionMatrix();
    const h = S.comparacao.altura, w = S.comparacao.largura;
    ctx.enquadrar({ mn: [-w / 2, 0, -w / 2], mx: [w / 2, h, w / 2] }, 0.88); return;
  }
  if (S.n > 1 && floresta?.raio) { ctx.camera.position.set(0, S.H * 1.6, floresta.raio * 1.25 + S.H * 2); ctx.controles.target.set(0, S.H * 0.4, 0); ctx.controles.update(); return; }
  if (S.asset) ctx.enquadrar({ mn: S.asset.meta.caixa.mn.map((v, i) => (i === 1 ? Math.min(v, 0) : v)), mx: S.asset.meta.caixa.mx }, 0.9);
}

// ------------------------------------------------------------------------------------------------------------
// Floresta, resolução e meshlets (WebGPU)
// ------------------------------------------------------------------------------------------------------------
let pipelineMeshlet = null, pipelinePadrao = null;
async function montarFloresta() {
  if (!S.niveis) return;
  floresta.limpar();
  if (ctx.webgpu) {
    pipelinePadrao ??= ctx.renderer.drawingPipeline;
    if (S.modo === 'meshlets' && S.n > 1) {
      if (!pipelineMeshlet) { const { MeshletDrawingPipeline } = await import('three/addons/pipelines/MeshletDrawingPipeline.js'); pipelineMeshlet = new MeshletDrawingPipeline({ lodThreshold: 1, occlusionCulling: true }); }
      ctx.renderer.drawingPipeline = pipelineMeshlet;
    } else if (pipelinePadrao) ctx.renderer.drawingPipeline = pipelinePadrao;
  }
  if (S.n > 1) {
    if (S.modo === 'individual' && S.n > 2000) { aviso('Sem instancing, 10 mil árvores criariam dezenas de milhares de objetos: limite de 2.000 neste modo.', 5000); S.n = 1000; UI.n.value = '1000'; }
    const lods = S.modo === 'lod' ? S.niveis.slice(0, 3) : S.niveis;
    floresta.construir(lods, S.n, S.modo, { altura: S.H, largura: Math.max(S.W, S.H * 0.3), impostor: S.modo === 'lod' ? S.impostor : null });
    ctx.ajustarEscala(S.H, floresta.raio + S.W);
  } else ctx.ajustarEscala(S.H, Math.max(S.W, S.H) * 0.8);
  aplicarVisibilidade();
  if (!S.fixarCamera) enquadrar();
  med.zerar();
}

function aplicarResolucao() {
  const v = S.escalaRender, c = ctx.renderer.domElement, w = c.clientWidth, h = c.clientHeight;
  if (v === '720' || v === '1080') { const alvoH = v === '720' ? 720 : 1080; ctx.renderer.setPixelRatio(alvoH / h); }
  else ctx.renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * +v);
  ctx.redimensionar(); med.zerar();
}

// ------------------------------------------------------------------------------------------------------------
// Comparação lado a lado (todos os geradores no mesmo cenário, mesma altura, mesma luz)
// ------------------------------------------------------------------------------------------------------------
async function compararLadoALado(cenario = S.cenario || 'controle') {
  const cen = CENARIOS[cenario];
  limparComparacao();
  aviso(`Gerando ${cen.nome} em todos os geradores…`, 0);
  const lista = GERADORES.filter(g => cen.escolhas[g.id]);
  const resultados = await Promise.all(lista.map(async g => {
    try { const a = await gerar(g.id, cen.escolhas[g.id], { seed: S.ajustes.seed, altura: cen.altura }, { lods: false }); return { g, a }; }
    catch (e) { return { g, erro: String(e.message).split('\n')[0] }; }
  }));
  // pequenos múltiplos: cada gerador na sua célula, todos com a MESMA câmera (mesma altura → mesma escala)
  const itens = [];
  let largura = cen.altura * 0.5;
  for (const r of resultados) {
    const it = { nome: r.g.nome, erro: r.erro };
    if (r.a) {
      const n = montar(r.a, mats)[0], c = r.a.meta.caixa;
      n.grupo.position.set(-(c.mx[0] + c.mn[0]) / 2, 0, -(c.mx[2] + c.mn[2]) / 2);
      ctx.cena.add(n.grupo); n.grupo.visible = false;
      largura = Math.max(largura, c.mx[0] - c.mn[0], c.mx[2] - c.mn[2]);
      Object.assign(it, { grupo: n.grupo, especie: r.a.nome || r.a.especie, tri: r.a.lods[0].triangulos, ms: r.a.medidas.idaVolta, geos: n.geos, material: n.materialProprio });
    }
    it.el = rotulo(it.erro ? `${it.nome}: ${it.erro}` : `${it.nome} · ${it.especie}\n${fmt(it.tri, 0)} tri · ${fmt(it.ms, 0)} ms`);
    itens.push(it);
  }
  S.comparacao = { itens, altura: cen.altura, largura, nome: cen.nome };
  ctx.ajustarEscala(cen.altura, largura);
  ctx.agua.visible = false;
  floresta.limpar();
  aplicarVisibilidade(); enquadrar(); aviso('');
}
function rotulo(txt) { const d = document.createElement('div'); d.className = 'rotulo3d'; d.style.whiteSpace = 'pre'; d.textContent = txt; document.body.append(d); return d; }
function limparComparacao() {
  for (const r of extrasCena.rotulos) r.el.remove(); extrasCena.rotulos = [];
  if (S.comparacao) { for (const it of S.comparacao.itens) { it.el.remove(); if (it.grupo) { ctx.cena.remove(it.grupo); for (const g of Object.values(it.geos)) g.dispose(); it.material?.liberar(); } } S.comparacao = null; }
  for (const b of $('cenarios').children) b.setAttribute('aria-pressed', 'false');
}
/** Área da tela livre dos painéis (as células da comparação ficam dentro dela). */
function areaLivre() {
  const c = ctx.renderer.domElement, W = c.clientWidth, H = c.clientHeight;
  if (W <= 760 || document.body.classList.contains('semPaineis')) return { x: 0, y: 0, w: W, h: H };
  const p = $('painel').getBoundingClientRect(), hud = $('hud').getBoundingClientRect(), topo = document.querySelector('.barra').getBoundingClientRect().bottom + 6;
  const x0 = p.right + 8, x1 = hud.left - 8;
  return { x: x0, y: topo, w: Math.max(200, x1 - x0), h: H - topo - 8 };
}

// ------------------------------------------------------------------------------------------------------------
// HUD
// ------------------------------------------------------------------------------------------------------------
let tHUD = 0, dispositivo;
function memoriaGeometrias() {
  let b = 0;
  for (const n of S.niveis || []) for (const g of Object.values(n.geos)) b += bytesGeo(g);
  if (S.impostor) b += S.impostor.alvo.width * S.impostor.alvo.height * (S.impostor.meiaPrecisao ? 8 : 4);
  if (floresta) for (const o of floresta.objs) if (o.isInstancedMesh) b += o.instanceMatrix.array.byteLength;
  return b;
}
function atualizarHUD(forcar) {
  const agora = performance.now();
  if (!forcar && agora - tHUD < 500) return; tHUD = agora;
  const a = S.asset, r = med.resumo();
  const sw = gpuDeSoftware(dispositivo.gpu);
  const L = a ? a.lods : [];
  const linhas = [
    ['Gerador', info.nome || S.gerador], ['Espécie', a ? a.nome || a.especie : '—'],
    ['Geração (worker)', a ? fmt(a.tempos?.total, 0) + ' ms' : '—'], ['Ida e volta', a ? fmt(a.medidas?.idaVolta, 0) + ' ms' : '—'],
    ['Carga do worker', a ? fmt(a.medidas?.tCargaWorker, 0) + ' ms' : '—'], ['Dados transferidos', a ? fmt(a.medidas?.bytes / 1048576, 2) + ' MB' : '—'],
    ['Triângulos LOD0/1/2', L.length ? L.slice(0, 3).map(l => fmt(l.triangulos, 0)).join(' / ') : '—'], ['Origem dos LODs', L.length > 1 ? (L[1].origem === 'meshopt' ? 'meshoptimizer' : 'estrutural') : '—'],
    ['Exemplares', S.n.toLocaleString('pt-BR') + (S.n > 1 ? ' · ' + S.modo : '')],
    ['FPS médio', fmt(r.fps, 1)], ['Quadro p50/p95', `${fmt(r.p50, 1)} / ${fmt(r.p95, 1)} ms`], ['CPU do quadro', fmt(r.cpu, 2) + ' ms'],
    ['GPU do quadro', r.gpu != null ? fmt(r.gpu, 2) + ' ms' : ctx.webgpu ? '— (sem timer)' : '— (sem EXT timer)'],
    ['Chamadas de desenho', fmt(r.chamadas, 0)], ['Triângulos/quadro', fmt(r.triangulos, 0)],
    ['Geometria na GPU', fmt(memoriaGeometrias() / 1048576, 2) + ' MB'], ['Heap JS', r.heapMB != null ? fmt(r.heapMB, 0) + ' MB' : '—'],
  ];
  if (floresta?.stats?.porNivel) linhas.push(['Por nível (0/1/2/imp)', floresta.stats.porNivel.join(' / ')]);
  if (S.meshletInfo && S.vista === 'meshlets') linhas.push(['Meshlets', `${S.meshletInfo.quantidade} · ${fmt(S.meshletInfo.triMedios, 1)} tri/meshlet`]);
  if (pipelineMeshlet && ctx.renderer.drawingPipeline === pipelineMeshlet) linhas.push(['Tri. após recorte GPU', fmt(pipelineMeshlet.info?.triangles, 0)]);
  if (a && info.partes) linhas.push(['Separação das partes', Object.entries(info.partes).map(([k, v]) => `${k} ${v === 'exata' ? '✓' : '≈'}`).join(' ')]);
  const essenciais = new Set(['Gerador', 'Triângulos LOD0/1/2', 'Quadro p50/p95', 'GPU do quadro', 'Chamadas de desenho']);
  $('medidas').innerHTML = linhas.map(([k, v]) => { const c = essenciais.has(k) ? '' : ' class="extra"'; return `<dt${c}>${esc(k)}</dt><dd${c}>${esc(v)}</dd>`; }).join('');
  $('avisoGPU').textContent = sw ? 'GPU emulada por software: FPS e tempos de GPU não valem como desempenho.' : '';
  $('fonte').textContent = `${dispositivo.gpu} · ${ctx.motor}${dispositivo.movel ? ' · móvel' : ''}`;
}
function ultimoRelatorio() { return { quando: new Date().toString(), dispositivo, gerador: S.gerador, especie: S.especie, ajustes: S.ajustes, medidas: med.resumo(), asset: S.asset && { tempos: S.asset.tempos, medidas: S.asset.medidas, tris: S.asset.lods.map(l => l.triangulos) }, bench: window.__bench || null }; }
/** Baixa um arquivo: dentro do Claude, pela capacidade "downloads"; fora dele (GitHub Pages, servidor local), por <a download>. */
async function salvar(nome, blob) {
  try {
    const d = window.claude?.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 3000))]) : null;
    if (d) { await d.save({ filename: nome, data: blob }); return true; }
  } catch (e) { console.warn('downloads', e); return false; }
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = nome;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
async function copiar(txt) { try { await navigator.clipboard.writeText(txt); aviso('Copiado.'); } catch { aviso('O navegador recusou a cópia.'); } }

// ------------------------------------------------------------------------------------------------------------
// Exportação GLB
// ------------------------------------------------------------------------------------------------------------
async function exportarGLB(comLods) {
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
  const raiz = new THREE.Group(); raiz.name = `${S.gerador}_${S.especie}`;
  const niveis = comLods ? S.niveis.filter(n => n.origem !== 'impostor') : [S.niveis[0]];
  for (const n of niveis) { const g = n.grupo.clone(); g.visible = true; g.children.forEach(m => (m.visible = true)); raiz.add(g); }
  const exp = new GLTFExporter();
  const buf = await exp.parseAsync(raiz, { binary: true });
  const nome = `${S.gerador}-${S.especie}-seed${S.ajustes.seed}.glb`.replace(/[^\w.-]+/g, '_');
  const ok = await salvar(nome, new Blob([buf], { type: 'model/gltf-binary' }));
  UI.exportNota.textContent = `GLB de ${fmt(buf.byteLength / 1048576, 2)} MB (${niveis.length} nível(is), partes como malhas nomeadas)${ok ? '.' : ': o navegador recusou o download.'}`;
}

// ------------------------------------------------------------------------------------------------------------
// Eficiência dos LODs: na distância em que cada nível entra, compara a imagem do LOD0 com a do nível (cobertura em
// IoU e diferença média de cor) e mede quantos triângulos sobram. Independe da GPU: o resultado é o mesmo com
// GPU emulada, porque compara pixels, não tempo.
// ------------------------------------------------------------------------------------------------------------
async function avaliarLODs({ lado = 720 } = {}) {
  if (ctx.webgpu || !S.niveis) { aviso('Avaliação de LOD disponível no WebGL2.'); return null; }
  const r = ctx.renderer, alvo = new THREE.WebGLRenderTarget(lado, lado, { samples: 4 });
  const cam = new THREE.PerspectiveCamera(ctx.camera.fov, 1, 0.01, 5000);
  const cena = new THREE.Scene();
  for (const l of ctx.cena.children) if (l.isLight) cena.add(l.clone());
  const H = S.H, dist = [2.5, 6, 14].map(d => d * H), linhas = [];
  const foto = (grupo, d) => {
    const pai = grupo.parent, vis = grupo.visible; cena.add(grupo); grupo.visible = true;
    cam.position.set(0, H * 0.5, d); cam.lookAt(0, H * 0.5, 0);
    const antes = r.getRenderTarget(), cor = r.getClearColor(new THREE.Color()), a = r.getClearAlpha();
    r.setRenderTarget(alvo); r.setClearColor(0x000000, 0); r.clear(); r.render(cena, cam);
    const px = new Uint8Array(lado * lado * 4); r.readRenderTargetPixels(alvo, 0, 0, lado, lado, px);
    r.setRenderTarget(antes); r.setClearColor(cor, a);
    if (pai) pai.add(grupo); grupo.visible = vis;
    return px;
  };
  const comparar = (A, B) => {
    let inter = 0, uniao = 0, dif = 0, n = 0;
    for (let i = 0; i < A.length; i += 4) {
      const a = A[i + 3] > 8, b = B[i + 3] > 8;
      if (a && b) inter++; if (a || b) { uniao++; dif += (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2])) / 3; n++; }
    }
    return { iou: uniao ? inter / uniao : 1, difCor: n ? dif / n : 0, pixels: uniao };
  };
  for (let k = 1; k < S.niveis.length; k++) {
    const d = dist[Math.min(k - 1, 2)];
    const base = foto(S.niveis[0].grupo, d), nivel = foto(S.niveis[k].grupo, d), c = comparar(base, nivel);
    const t0 = S.niveis[0].triangulos, tk = S.niveis[k].triangulos;
    linhas.push({ nivel: k === 3 ? 'impostor' : 'LOD' + k, origem: S.niveis[k].origem, distancia: d, distanciaEmAlturas: d / H, triangulos: tk, fracaoTri: tk / t0, iou: c.iou, difCor: c.difCor, pixelsObjeto: c.pixels });
  }
  alvo.dispose();
  const res = { dispositivo, motor: ctx.motor, gerador: S.gerador, especie: S.especie, resolucao: `${lado}×${lado} (fov ${ctx.camera.fov}°)`, linhas, softwareGPU: false };
  window.__lods = res;
  return res;
}

// ------------------------------------------------------------------------------------------------------------
// Benchmark
// ------------------------------------------------------------------------------------------------------------
const esperar = ms => new Promise(r => setTimeout(r, ms));
let orbita = null;
const proximoQuadro = () => new Promise(r => requestAnimationFrame(() => r(performance.now())));

/** Rajada: N quadros seguidos fora do requestAnimationFrame, cada um esperando a GPU terminar (leitura de 1 pixel no WebGL2,
 *  onSubmittedWorkDone no WebGPU). Não depende do vsync nem do navegador limitar o rAF quando a janela fica oculta:
 *  mede o custo real de CPU + GPU de cada quadro nesta máquina. */
async function medirRajada(n = 40) {
  const R = Math.max(S.H * 2.6, (floresta.raio || 0) * 0.95), alt = S.H * 1.15, r = ctx.renderer;
  const gl = !ctx.webgpu ? r.getContext() : null, ext = gl ? gl.getExtension('EXT_disjoint_timer_query_webgl2') : null;
  const paredes = [], cpus = [], consultas = [], px = new Uint8Array(4);
  let porNivel = '';
  pausado = true;
  try {
    for (let i = -3; i < n; i++) {
      const k = (i / n) * Math.PI * 2;
      ctx.camera.position.set(Math.sin(k) * R, alt, Math.cos(k) * R); ctx.camera.lookAt(0, S.H * 0.35, 0); ctx.camera.updateMatrixWorld();
      const t0 = performance.now();
      floresta.atualizar(ctx.camera);
      if (!ctx.webgpu) r.info.reset();
      let q = null; if (ext && i >= 0) { q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); }
      r.render(ctx.cena, ctx.camera);
      if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); consultas.push(q); }
      const t1 = performance.now();
      // ler 1 pixel obriga a esperar a GPU terminar o quadro (gl.finish não bloqueia no Chrome)
      if (gl) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); else await r.backend.device.queue.onSubmittedWorkDone();
      const t2 = performance.now();
      if (i >= 0) { paredes.push(t2 - t0); cpus.push(t1 - t0); }
      if (i === n >> 1 && floresta.stats.porNivel) porNivel = floresta.stats.porNivel.join('/');
    }
  } finally { pausado = false; }
  const gpus = [];
  for (let tent = 0; tent < 40 && consultas.length; tent++) {
    while (consultas.length && gl.getQueryParameter(consultas[0], gl.QUERY_RESULT_AVAILABLE)) { const q = consultas.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) gpus.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
    if (consultas.length) await esperar(25);
  }
  const info = r.info.render || {};
  return {
    rajadaQuadros: paredes.length, rajadaP50: percentil(paredes, 0.5), rajadaP95: percentil(paredes, 0.95), rajadaFPS: 1000 / percentil(paredes, 0.5),
    rajadaCPU: percentil(cpus, 0.5), rajadaGPU: gpus.length ? percentil(gpus, 0.5) : null, rajadaGPUp95: gpus.length ? percentil(gpus, 0.95) : null,
    // no WebGPU, info.render.triangles acumula entre quadros: não vale como contagem por quadro
    chamadasRajada: (ctx.webgpu ? info.drawCalls : info.calls) ?? null, triangulosRajada: ctx.webgpu ? null : info.triangles ?? null, porNivelRajada: porNivel,
    ...(ctx.webgpu && r.drawingPipeline?.info ? { meshletClusters: r.drawingPipeline.info.clusters, meshletTriangulos: r.drawingPipeline.info.triangles } : {}),
  };
}
/** Órbita fixa em volta da floresta: aquece, zera o medidor e amostra por `duracao` ms (no máximo `maxQuadros`).
 *  Se um quadro do aquecimento passar de 2 s, a medição para e a linha fica marcada como inviável neste aparelho. */
async function medirCena(duracao = 3000, aquecimento = 800, maxQuadros = 600) {
  const R = Math.max(S.H * 2.6, (floresta.raio || 0) * 0.95), alt = S.H * 1.15, t0 = performance.now();
  orbita = { R, alt, t0, dur: duracao + aquecimento };
  let ant = await proximoQuadro();
  while (performance.now() - t0 < aquecimento) { const t = await proximoQuadro(); if (t - ant > 2000) { orbita = null; return { inviavel: true, quadroAquecimento: t - ant }; } ant = t; }
  med.zerar();
  const t1 = performance.now(); let q = 0;
  while (performance.now() - t1 < duracao && q < maxQuadros) { await proximoQuadro(); q++; }
  const r = med.resumo();
  orbita = null;
  return r;
}
async function benchmark({ contagens = [1, 10, 100, 1000, 10000], modos = null, duracao = 3000 } = {}) {
  if (!S.niveis) return;
  limparComparacao();
  modos ||= ctx.webgpu ? ['instancing', 'meshlets', 'individual'] : ['individual', 'instancing', 'lod'];
  const linhas = [], n0 = S.n, m0 = S.modo;
  for (const modo of modos) {
    let parou = false;
    for (const n of contagens) {
      if (parou) { linhas.push({ modo, n, nota: 'pulado: o anterior passou de 1 s por quadro' }); continue; }
      if (modo === 'individual' && n > 2000) { linhas.push({ modo, n, nota: 'não executado: >2.000 objetos sem instancing' }); continue; }
      aviso(`Benchmark: ${modo}, ${n.toLocaleString('pt-BR')} exemplares…`, 0);
      S.n = n; S.modo = modo;
      const tm = performance.now(); await montarFloresta(); const tMontagem = performance.now() - tm;
      const rj = await medirRajada(40);
      const r = rj.rajadaP50 > 2000 ? { inviavel: true } : await medirCena(duracao);
      const limitado = r.p50 > 500 && rj.rajadaP50 < 200; // o navegador segurou o rAF (janela oculta ou coberta)
      linhas.push({ modo, n, tMontagem, ...rj, ...r, nota: rj.rajadaP50 > 2000 ? 'inviável: quadro > 2 s' : limitado ? 'rAF limitado pelo navegador: use os valores de rajada' : '', triEsperados: floresta.triangulosEsperados(S.niveis), memGeoMB: memoriaGeometrias() / 1048576, porNivel: floresta.stats.porNivel ? floresta.stats.porNivel.join('/') : '' });
      if (rj.rajadaP50 > 1000) parou = true;
    }
  }
  S.n = n0; S.modo = m0; await montarFloresta();
  const res = { dispositivo, motor: ctx.motor, gerador: S.gerador, especie: S.especie, asset: { tris: S.asset.lods.map(l => l.triangulos), tempos: S.asset.tempos, medidas: S.asset.medidas }, resolucao: `${ctx.renderer.domElement.width}×${ctx.renderer.domElement.height}`, linhas, softwareGPU: gpuDeSoftware(dispositivo.gpu) };
  window.__bench = res; aviso('');
  mostrarTabela(res);
  return res;
}
async function benchmarkGeradores(cenario = S.cenario || 'controle', n = 1000) {
  const cen = CENARIOS[cenario], g0 = S.gerador, e0 = S.especie, a0 = S.ajustes.altura, linhas = [];
  for (const g of GERADORES) {
    const esp = cen.escolhas[g.id]; if (!esp) { linhas.push({ gerador: g.nome, nota: 'sem espécie equivalente' }); continue; }
    aviso(`Comparando ${g.nome}…`, 0);
    S.gerador = g.id; S.especie = esp; S.ajustes.altura = cen.altura; info = await catalogo(g.id);
    await regenerar(); if (!S.asset || S.asset.gerador !== g.id) { linhas.push({ gerador: g.nome, nota: 'erro na geração' }); continue; }
    const base = { gerador: g.nome, especie: esp, tris0: S.asset.lods[0].triangulos, tris1: S.asset.lods[1]?.triangulos, tris2: S.asset.lods[2]?.triangulos, origemLOD: S.asset.lods[1]?.origem, geracaoMs: S.asset.tempos.total, idaVoltaMs: S.asset.medidas.idaVolta, cargaWorkerMs: S.asset.medidas.tCargaWorker, MB: S.asset.medidas.bytes / 1048576 };
    for (const modo of ['instancing', ctx.webgpu ? 'meshlets' : 'lod']) {
      S.n = n; S.modo = modo; await montarFloresta();
      const rj = await medirRajada(40);
      const r = await medirCena(2000);
      linhas.push({ ...base, modo, n, ...rj, ...r, triEsperados: floresta.triangulosEsperados(S.niveis), porNivel: floresta.stats.porNivel ? floresta.stats.porNivel.join('/') : '' });
    }
  }
  S.gerador = g0; S.especie = e0; S.ajustes.altura = a0; S.n = 1; info = await catalogo(g0); await regenerar({ reenquadrar: true });
  const res = { dispositivo, motor: ctx.motor, cenario, linhas, softwareGPU: gpuDeSoftware(dispositivo.gpu) };
  window.__benchGeradores = res; aviso(''); mostrarTabela(res); return res;
}
function mostrarTabela(res) {
  const t = $('tabela'), cols = Object.keys(res.linhas.reduce((o, l) => Object.assign(o, l), {})).filter(k => !['amostras', 'geometrias', 'texturas'].includes(k));
  const cel = v => (typeof v === 'number' ? fmt(v, Math.abs(v) < 10 ? 2 : 1) : esc(v ?? ''));
  t.innerHTML = `<div class="grade2" style="margin-bottom:10px;grid-template-columns:1fr 1fr 1fr"><button class="botao forte" id="copiarBench">Copiar JSON</button><button class="botao" id="baixarBench">Baixar JSON</button><button class="botao" id="fecharBench">Fechar</button></div>
    <p class="nota">${esc(res.dispositivo.gpu)} · ${esc(res.motor)} · ${res.softwareGPU ? '<b>GPU emulada: tempos não valem como desempenho</b>' : 'medido neste dispositivo'}</p>
    <div class="scroll"><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${res.linhas.map(l => `<tr>${cols.map(c => `<td>${cel(l[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  t.style.display = 'block';
  $('copiarBench').onclick = () => copiar(JSON.stringify(res, null, 2));
  $('baixarBench').onclick = () => salvar(`medicoes-${res.gerador || res.cenario || 'lab'}-${Date.now()}.json`, new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' }));
  $('fecharBench').onclick = () => (t.style.display = 'none');
}

// ------------------------------------------------------------------------------------------------------------
// Seletores de gerador, espécie e cenário
// ------------------------------------------------------------------------------------------------------------
async function escolherGerador(id, especie) {
  S.gerador = id; limparComparacao();
  $('gerador').value = id;
  aviso('Carregando ' + GERADORES.find(g => g.id === id).nome + '…', 0);
  try { info = await catalogo(id); } catch (e) { aviso('Não carregou: ' + e.message, 8000); return; }
  $('especie').innerHTML = info.especies.map(e => `<option value="${esc(e.id)}">${esc(e.nome)}</option>`).join('');
  S.especie = especie && info.especies.some(e => e.id === especie) ? especie : info.especies[0].id;
  $('especie').value = S.especie;
  atualizarDisponiveis();
  await regenerar({ reenquadrar: true });
}

function construirBarra() {
  $('gerador').innerHTML = GERADORES.map(g => `<option value="${g.id}">${esc(g.nome)}</option>`).join('');
  $('gerador').onchange = e => escolherGerador(e.target.value);
  $('especie').onchange = e => { S.especie = e.target.value; limparComparacao(); regenerar({ reenquadrar: true }); };
  const cen = $('cenarios');
  cen.innerHTML = Object.entries(CENARIOS).map(([k, c]) => `<button data-c="${k}" aria-pressed="false">${esc(c.nome)}</button>`).join('');
  cen.onclick = e => {
    const k = e.target.dataset?.c; if (!k) return;
    S.cenario = k; for (const b of cen.children) b.setAttribute('aria-pressed', b.dataset.c === k);
    compararLadoALado(k);
  };
}

// ------------------------------------------------------------------------------------------------------------
// Laço de render
// ------------------------------------------------------------------------------------------------------------
const _p = new THREE.Vector3();
let pausado = false;
function quadro(t) {
  if (pausado) return;
  med.inicioQuadro(t);
  if (orbita) {
    const k = ((performance.now() - orbita.t0) / orbita.dur) * Math.PI * 2;
    ctx.camera.position.set(Math.sin(k) * orbita.R, orbita.alt, Math.cos(k) * orbita.R);
    ctx.controles.target.set(0, S.H * 0.35, 0); ctx.camera.lookAt(ctx.controles.target);
  } else ctx.controles.update();
  floresta.atualizar(ctx.camera);
  for (const r of extrasCena.rotulos) {
    _p.copy(r.pos).project(ctx.camera);
    const c = ctx.renderer.domElement;
    r.el.style.left = ((_p.x * 0.5 + 0.5) * c.clientWidth) + 'px'; r.el.style.top = ((-_p.y * 0.5 + 0.5) * c.clientHeight + 6) + 'px';
    r.el.style.display = _p.z < 1 ? 'block' : 'none';
  }
  if (!ctx.webgpu) ctx.renderer.info.reset();
  med.inicioGPU();
  if (S.comparacao) renderComparacao(); else ctx.renderer.render(ctx.cena, ctx.camera);
  med.fimGPU();
  med.fimQuadro();
  atualizarHUD();
}

function renderComparacao() {
  const r = ctx.renderer, c = r.domElement, W = c.clientWidth, H = c.clientHeight, A = areaLivre();
  const itens = S.comparacao.itens, n = itens.length;
  const cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(n * (A.w / A.h) / 0.75)))), rows = Math.ceil(n / cols);
  const cw = A.w / cols, ch = A.h / rows;
  ctx.camera.aspect = cw / ch; ctx.camera.updateProjectionMatrix();
  r.setScissorTest(false); r.setViewport(0, 0, W, H); r.clear();
  r.setScissorTest(true);
  itens.forEach((it, i) => {
    const cx = A.x + (i % cols) * cw, cy = A.y + Math.floor(i / cols) * ch;
    it.el.style.left = (cx + cw / 2) + 'px'; it.el.style.top = (cy + ch - 40) + 'px'; it.el.style.display = 'block';
    for (const o of itens) if (o.grupo) o.grupo.visible = o === it;
    r.setViewport(cx, H - cy - ch, cw, ch); r.setScissor(cx, H - cy - ch, cw, ch);
    r.render(ctx.cena, ctx.camera);
  });
  r.setScissorTest(false); r.setViewport(0, 0, W, H);
}

async function iniciar() {
  ctx = await criarCena($('tela'), { webgpu: window.__motor.webgpu });
  if (!ctx.webgpu) ctx.renderer.info.autoReset = false;
  mats = criarMateriais({ webgpu: ctx.webgpu });
  med = new Medidor(ctx.renderer, ctx.webgpu);
  floresta = new Floresta(ctx);
  dispositivo = infoDispositivo(ctx);
  // celular: começa com menos pixels; se o quadro passar de ~40 ms depois de aquecer, reduz mais e avisa
  if (dispositivo.movel) { S.escalaRender = '0.75'; ctx.renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * 0.75); ctx.redimensionar(); }
  construirBarra(); construirPainel();
  ctx.renderer.setAnimationLoop(quadro);
  const h = location.hash.replace('#', '');
  await escolherGerador(GERADORES.some(g => g.id === h) ? h : 'viniverso', 'mangue-vermelho');
  setTimeout(() => {
    const r = med.resumo();
    if (dispositivo.movel && r.p50 > 40) { S.escalaRender = '0.5'; UI.res.value = '0.5'; aplicarResolucao(); aviso(`Quadro em ${fmt(r.p50, 0)} ms: resolução reduzida a 50% neste aparelho.`, 6000); }
  }, 4000);
  window.__lab = { S, ctx, med, floresta, montarFloresta, medirRajada, benchmark, benchmarkGeradores, avaliarLODs, mostrarTabela, escolherGerador, compararLadoALado, regenerar, gerar, aplicarVista };
}
iniciar().catch(e => { console.error(e); aviso('Falha ao iniciar: ' + e.message, 0); });
