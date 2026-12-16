// Viniverso · Adaptadores: código comum que converte a saída de cada biblioteca (BufferGeometry do three) para o
// formato comum do laboratório (arrays tipados por parte). Este arquivo é empacotado junto com cada biblioteca
// em vendor/<id>.worker.js por ferramentas/empacotar.mjs; não roda direto no navegador.

export const FORMATO = 'viniverso.vegetacao/1';
export const ATLAS_FOLHAS = ['oval', 'lanceolada', 'composta', 'grande', 'acicular', 'flor', 'bromelia', 'escama', 'ramo-oval', 'ramo-lanceolada', 'ramo-composta', 'ramo-grande', 'ramo-flor', 'ramo-acicular', 'ramo-escama', 'vazio'];

/** BufferGeometry (indexada ou não, com ou sem normal/uv/cor) → malha do formato comum. `matriz` (Matrix4.elements) é aplicada se dada. */
export function malhaDe(geo, { cor = [1, 1, 1], matriz = null } = {}) {
  const P = geo.attributes.position;
  if (!P || !P.count) return null;
  const n = P.count;
  const position = new Float32Array(n * 3), normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), color = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { position[i * 3] = P.getX(i); position[i * 3 + 1] = P.getY(i); position[i * 3 + 2] = P.getZ(i); }
  let N = geo.attributes.normal;
  if (!N) { geo.computeVertexNormals(); N = geo.attributes.normal; }
  for (let i = 0; i < n; i++) { normal[i * 3] = N.getX(i); normal[i * 3 + 1] = N.getY(i); normal[i * 3 + 2] = N.getZ(i); }
  const U = geo.attributes.uv;
  if (U) for (let i = 0; i < n; i++) { uv[i * 2] = U.getX(i); uv[i * 2 + 1] = U.getY(i); }
  const C = geo.attributes.color;
  for (let i = 0; i < n; i++) {
    const c = C ? [C.getX(i), C.getY(i), C.getZ(i)] : [1, 1, 1];
    color[i * 3] = c[0] * cor[0]; color[i * 3 + 1] = c[1] * cor[1]; color[i * 3 + 2] = c[2] * cor[2];
  }
  let index;
  if (geo.index) { index = new Uint32Array(geo.index.count); for (let i = 0; i < geo.index.count; i++) index[i] = geo.index.getX(i); }
  else { index = new Uint32Array(n); for (let i = 0; i < n; i++) index[i] = i; }
  const m = { position, normal, uv, color, index };
  if (matriz) transformar(m, matriz);
  return m;
}

export function transformar(m, e) {
  const p = m.position, nn = m.normal;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2];
    p[i] = e[0] * x + e[4] * y + e[8] * z + e[12]; p[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; p[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    const a = nn[i], b = nn[i + 1], c = nn[i + 2];
    let X = e[0] * a + e[4] * b + e[8] * c, Y = e[1] * a + e[5] * b + e[9] * c, Z = e[2] * a + e[6] * b + e[10] * c;
    const l = Math.hypot(X, Y, Z) || 1; nn[i] = X / l; nn[i + 1] = Y / l; nn[i + 2] = Z / l;
  }
  return m;
}

/** Junta várias malhas numa só. */
export function juntar(lista) {
  lista = lista.filter(Boolean);
  if (!lista.length) return null;
  if (lista.length === 1) return lista[0];
  let nv = 0, ni = 0;
  for (const m of lista) { nv += m.position.length / 3; ni += m.index.length; }
  const out = { position: new Float32Array(nv * 3), normal: new Float32Array(nv * 3), uv: new Float32Array(nv * 2), color: new Float32Array(nv * 3), index: new Uint32Array(ni) };
  let v = 0, i = 0;
  for (const m of lista) {
    out.position.set(m.position, v * 3); out.normal.set(m.normal, v * 3); out.uv.set(m.uv, v * 2); out.color.set(m.color, v * 3);
    for (let k = 0; k < m.index.length; k++) out.index[i + k] = m.index[k] + v;
    v += m.position.length / 3; i += m.index.length;
  }
  return out;
}

/** Separa os triângulos de uma malha em partes segundo `parteDoTri(t, a, b, c)` → nome da parte. */
export function separar(m, parteDoTri) {
  const grupos = {};
  for (let t = 0; t < m.index.length / 3; t++) {
    const a = m.index[t * 3], b = m.index[t * 3 + 1], c = m.index[t * 3 + 2];
    const k = parteDoTri(t, a, b, c);
    (grupos[k] ||= []).push(t);
  }
  const out = {};
  for (const k in grupos) out[k] = subMalha(m, grupos[k]);
  return out;
}

export function subMalha(m, tris) {
  const mapa = new Int32Array(m.position.length / 3).fill(-1);
  let nv = 0;
  for (const t of tris) for (let k = 0; k < 3; k++) { const a = m.index[t * 3 + k]; if (mapa[a] < 0) mapa[a] = nv++; }
  const out = { position: new Float32Array(nv * 3), normal: new Float32Array(nv * 3), uv: new Float32Array(nv * 2), color: new Float32Array(nv * 3), index: new Uint32Array(tris.length * 3) };
  for (let a = 0; a < mapa.length; a++) {
    const b = mapa[a];
    if (b < 0) continue;
    out.position.set(m.position.subarray(a * 3, a * 3 + 3), b * 3); out.normal.set(m.normal.subarray(a * 3, a * 3 + 3), b * 3);
    out.uv.set(m.uv.subarray(a * 2, a * 2 + 2), b * 2); out.color.set(m.color.subarray(a * 3, a * 3 + 3), b * 3);
  }
  tris.forEach((t, i) => { out.index[i * 3] = mapa[m.index[t * 3]]; out.index[i * 3 + 1] = mapa[m.index[t * 3 + 1]]; out.index[i * 3 + 2] = mapa[m.index[t * 3 + 2]]; });
  return out;
}

/** Remapeia UVs de cartões [0,1]² para a casa de `forma` no atlas de folhas do laboratório (4 × 2). */
export function uvParaAtlas(m, forma = 'oval') {
  const i = Math.max(0, ATLAS_FOLHAS.indexOf(forma)), u0 = (i % 4) * 0.25, v0 = Math.floor(i / 4) * 0.25;
  for (let k = 0; k < m.uv.length; k += 2) {
    const u = Math.min(1, Math.max(0, m.uv[k])), v = Math.min(1, Math.max(0, m.uv[k + 1]));
    m.uv[k] = u0 + 0.003 + u * 0.244; m.uv[k + 1] = v0 + 0.003 + v * 0.244;
  }
  return m;
}

/** Recria UVs de cartão (0,0)(1,0)(1,1)(0,1) para folhas feitas de quads soltos de 4 vértices (quando o UV original é de um atlas). */
export function uvCartoes(m) {
  const n = m.position.length / 3;
  if (n % 4) return false;
  const q = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (let i = 0; i < n; i++) { m.uv[i * 2] = q[i % 4][0]; m.uv[i * 2 + 1] = q[i % 4][1]; }
  return true;
}

export function caixaDe(partes) {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const k in partes) { const p = partes[k].position; for (let i = 0; i < p.length; i += 3) for (let c = 0; c < 3; c++) { if (p[i + c] < mn[c]) mn[c] = p[i + c]; if (p[i + c] > mx[c]) mx[c] = p[i + c]; } }
  return { mn, mx };
}

/** Escala todas as partes para a altura pedida (altura medida acima do chão, y ≥ 0). */
export function escalarAltura(partes, altura) {
  const c = caixaDe(partes);
  const h = c.mx[1];
  if (!(h > 0) || !altura) return 1;
  const s = altura / h;
  for (const k in partes) { const p = partes[k].position; for (let i = 0; i < p.length; i++) p[i] *= s; }
  return s;
}

// Paleta comum: as bibliotecas trazem cores de vértice pensadas para as próprias texturas (tons claros que a textura
// escurece). Com o material comum do laboratório elas ficariam desbotadas; a paleta mantém só a variação de luminância.
export const PALETA = { tronco: [0.42, 0.33, 0.25], galhos: [0.42, 0.33, 0.25], raizes: [0.44, 0.35, 0.27], cipos: [0.36, 0.33, 0.2], folhas: [0.17, 0.33, 0.1] };
export function tingir(m, base) {
  const c = m.color, n = c.length / 3;
  let soma = 0; const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) { lum[i] = 0.2126 * c[i * 3] + 0.7152 * c[i * 3 + 1] + 0.0722 * c[i * 3 + 2]; soma += lum[i]; }
  const med = soma / Math.max(1, n) || 1;
  for (let i = 0; i < n; i++) { const f = Math.min(1.4, Math.max(0.6, lum[i] / med)); c[i * 3] = base[0] * f; c[i * 3 + 1] = base[1] * f; c[i * 3 + 2] = base[2] * f; }
  return m;
}

/** Monta o asset do formato comum. `lods` é uma lista de objetos de partes (o primeiro é o LOD0). */
export function montarAsset({ gerador, especie, nome, seed, lods, meta, tempos, info, paleta = true, nativas = [] }) {
  const L = lods.map(partes => {
    for (const k of Object.keys(partes)) if (!partes[k] || !partes[k].index.length) delete partes[k];
    if (paleta) for (const k in partes) if (PALETA[k] && !nativas.includes(k)) tingir(partes[k], PALETA[k]);
    let tri = 0, ver = 0;
    for (const k in partes) { tri += partes[k].index.length / 3; ver += partes[k].position.length / 3; }
    return { partes, triangulos: tri, vertices: ver };
  });
  return { formato: FORMATO, gerador, especie, nome, seed, lods: L, esqueleto: null, meta: { ...meta, caixa: caixaDe(L[0].partes) }, tempos, info };
}

export function transferiveis(asset) {
  const out = new Set();
  for (const L of asset.lods) for (const k in L.partes) for (const a of Object.values(L.partes[k])) if (a && a.buffer) out.add(a.buffer);
  if (asset.texturas) for (const t of Object.values(asset.texturas)) if (t && t.rgba) out.add(t.rgba.buffer);
  return [...out];
}

/** Liga um adaptador ao protocolo de mensagens do laboratório (o mesmo do gerador autoral). */
export function servir(adaptador) {
  self.onmessage = async (e) => {
    const m = e.data;
    try {
      if (m.tipo === 'catalogo') { self.postMessage({ id: m.id, ok: true, catalogo: adaptador.info }); return; }
      const t0 = performance.now();
      const asset = await adaptador.gerar(m.especie, m.ajustes || {}, m.opcoes || {});
      asset.tempos = { ...(asset.tempos || {}), total: performance.now() - t0 };
      self.postMessage({ id: m.id, ok: true, asset }, transferiveis(asset));
    } catch (err) {
      self.postMessage({ id: m.id, ok: false, erro: String((err && err.stack) || err) });
    }
  };
}

/** Valor de um controle universal: ajustes vêm como fatores relativos ao padrão (1 = padrão) ou valores absolutos. */
export const fator = (aj, k, d = 1) => (aj[k] == null ? d : aj[k]);
