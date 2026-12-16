// Separação heurística de "madeira" (malha única de tronco + galhos + raízes) em partes, para bibliotecas que não
// expõem essa informação. Passo 1: componentes conexos. Passo 2: no componente dominante, triângulos perto do eixo
// do fuste viram tronco, abaixo do chão viram raiz, o resto galho. É uma aproximação para visualização isolada,
// não um dado da biblioteca: o laboratório marca essas partes como "≈ heurística".
import { subMalha } from './comum.js';

function componentes(m) {
  const n = m.position.length / 3, pai = new Int32Array(n);
  for (let i = 0; i < n; i++) pai[i] = i;
  const raiz = i => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  const unir = (a, b) => { a = raiz(a); b = raiz(b); if (a !== b) pai[a] = b; };
  for (let t = 0; t < m.index.length; t += 3) { unir(m.index[t], m.index[t + 1]); unir(m.index[t], m.index[t + 2]); }
  // vértices duplicados na mesma posição (costuras de UV) também unem
  const mapa = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.round(m.position[i * 3] * 2000) + ',' + Math.round(m.position[i * 3 + 1] * 2000) + ',' + Math.round(m.position[i * 3 + 2] * 2000);
    const j = mapa.get(k);
    if (j === undefined) mapa.set(k, i); else unir(i, j);
  }
  const comp = new Int32Array(n);
  for (let i = 0; i < n; i++) comp[i] = raiz(i);
  return comp;
}

export function classificarMadeira(m, { altura, alturaFuste = 0.35 } = {}) {
  const P = m.position, nTri = m.index.length / 3;
  let H = altura;
  if (!H) { H = 0; for (let i = 1; i < P.length; i += 3) H = Math.max(H, P[i]); }
  const comp = componentes(m);
  // estatística por componente
  const est = new Map();
  for (let t = 0; t < nTri; t++) {
    const a = m.index[t * 3], c = comp[a];
    let e = est.get(c);
    if (!e) est.set(c, e = { tris: 0, minY: Infinity, maxY: -Infinity });
    e.tris++;
    for (let k = 0; k < 3; k++) { const y = P[m.index[t * 3 + k] * 3 + 1]; e.minY = Math.min(e.minY, y); e.maxY = Math.max(e.maxY, y); }
  }
  // componente do fuste: o que toca o chão e mais sobe
  let fuste = -1, melhor = -Infinity;
  for (const [c, e] of est) { const s = (e.minY < H * 0.05 ? 1 : 0) * 1e6 + (e.maxY - e.minY) * 1000 + e.tris * 1e-3; if (s > melhor) { melhor = s; fuste = c; } }
  // eixo do fuste por fatias de altura (centro e raio medianos dos vértices perto do eixo anterior)
  const nf = 24, topo = H * Math.max(0.25, alturaFuste) * 1.25, fatias = [];
  let cx = 0, cz = 0, r = Infinity;
  for (let s = 0; s < nf; s++) {
    const y0 = (s / nf) * topo, y1 = ((s + 1) / nf) * topo, xs = [], zs = [];
    for (let i = 0; i < P.length; i += 3) {
      if (comp[i / 3] !== fuste) continue;
      const y = P[i + 1];
      if (y < y0 || y >= y1) continue;
      if (Number.isFinite(r) && Math.hypot(P[i] - cx, P[i + 2] - cz) > r * 2.5) continue;
      xs.push(P[i]); zs.push(P[i + 2]);
    }
    if (xs.length < 6) { fatias.push({ cx, cz, r }); continue; }
    const med = a => { const b = [...a].sort((p, q) => p - q); return b[b.length >> 1]; };
    cx = med(xs); cz = med(zs);
    const d = xs.map((x, i) => Math.hypot(x - cx, zs[i] - cz));
    const rr = med(d);
    r = Number.isFinite(r) ? Math.min(rr, r * 1.15) : rr;
    fatias.push({ cx, cz, r });
  }
  const grupos = { tronco: [], galhos: [], raizes: [] };
  for (let t = 0; t < nTri; t++) {
    const a = m.index[t * 3], b = m.index[t * 3 + 1], c = m.index[t * 3 + 2];
    const x = (P[a * 3] + P[b * 3] + P[c * 3]) / 3, y = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3, z = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3;
    const e = est.get(comp[a]);
    if (comp[a] !== fuste) { grupos[e.minY < H * 0.04 && e.maxY < H * 0.5 ? 'raizes' : 'galhos'].push(t); continue; }
    if (y < -H * 0.004) { grupos.raizes.push(t); continue; }
    if (y > topo) { grupos.galhos.push(t); continue; }
    const f = fatias[Math.max(0, Math.min(nf - 1, Math.floor((y / topo) * nf)))];
    const d = Math.hypot(x - f.cx, z - f.cz);
    grupos[d <= f.r * 1.6 ? 'tronco' : y < H * 0.06 ? 'raizes' : 'galhos'].push(t);
  }
  const out = {};
  for (const k in grupos) if (grupos[k].length) out[k] = subMalha(m, grupos[k]);
  return out;
}
