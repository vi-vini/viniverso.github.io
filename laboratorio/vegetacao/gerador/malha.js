// Viniverso · Malha: decompõe o esqueleto em cadeias contínuas e as reveste com tubos orientados por quadros de
// transporte paralelo (Wang et al., 2008, "dupla reflexão"), com colar de inserção nas junções; funde a base (ou tudo)
// por SDF quando pedido; e distribui as folhas em cartões. Sai um conjunto de partes com arrays tipados.
import { TIPO, PARTE_DO_TIPO } from './esqueleto.js';
import { malhaSDF } from './sdf.js';
import { ListaF, ListaI, Aleatorio, hash, add, sub, mul, madd, norm, len, dist, dot, cross, girar, inclinar, perpendicular, clamp, smooth } from './base.js';

const ehArvore = t => t === TIPO.TRONCO || t === TIPO.GALHO;
const mesmoGrupo = (a, b) => a === b;

/** Cadeias: começa em cada raiz do grafo, segue sempre o filho de maior peso do mesmo tipo; os outros abrem cadeias novas
 *  cujo primeiro ponto é o nó do pai (o tubo nasce dentro do tubo pai, escondendo a costura). */
export function cadeias(esq) {
  const nos = esq.nos, out = [], pilha = [];
  for (let i = 0; i < nos.length; i++) if (nos[i].pai < 0 && nos[i].f.length) pilha.push([i, -1]);
  while (pilha.length) {
    const [ini, pai] = pilha.pop();
    const lista = pai >= 0 ? [pai] : [];
    let cur = ini;
    for (;;) {
      lista.push(cur);
      const no = nos[cur];
      let main = -1;
      for (const f of no.f) if (mesmoGrupo(nos[f].tipo, no.tipo) && (main < 0 || nos[f].w > nos[main].w || (nos[f].w === nos[main].w && nos[f].r > nos[main].r))) main = f;
      for (const f of no.f) if (f !== main) pilha.push([f, cur]);
      if (main < 0) break;
      cur = main;
    }
    if (lista.length >= 2) out.push({ nos: lista, tipo: nos[ini].tipo, pai, aleta: !!nos[ini].aleta });
  }
  return out;
}

/** Subdivisão Catmull-Rom (uniforme) de uma polilinha com raios. */
function suavizar(P, R, RY, sub) {
  if (sub <= 1 || P.length < 3) return { P, R, RY };
  const p = [], r = [], ry = [];
  const n = P.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
    for (let s = 0; s < sub; s++) {
      const t = s / sub, t2 = t * t, t3 = t2 * t;
      const q = [0, 1, 2].map(k => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
      p.push(q); r.push(R[i] + (R[i + 1] - R[i]) * t); if (RY) ry.push(RY[i] + (RY[i + 1] - RY[i]) * t);
    }
  }
  p.push(P[n - 1]); r.push(R[n - 1]); if (RY) ry.push(RY[n - 1]);
  return { P: p, R: r, RY: RY ? ry : null };
}

/** Quadros de transporte paralelo pelo método da dupla reflexão (sem torção espúria, ao contrário de Frenet). */
export function quadrosPTF(P, N0) {
  const n = P.length, T = [], N = [], B = [];
  for (let i = 0; i < n; i++) T.push(norm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])));
  let r = N0 ? norm(sub(N0, mul(T[0], dot(N0, T[0])))) : perpendicular(T[0]);
  N.push(r); B.push(cross(T[0], r));
  for (let i = 0; i < n - 1; i++) {
    const v1 = sub(P[i + 1], P[i]), c1 = dot(v1, v1);
    if (c1 < 1e-14) { N.push(N[i]); B.push(B[i]); continue; }
    const rL = sub(N[i], mul(v1, (2 / c1) * dot(v1, N[i]))), tL = sub(T[i], mul(v1, (2 / c1) * dot(v1, T[i])));
    const v2 = sub(T[i + 1], tL), c2 = dot(v2, v2);
    const rn = c2 < 1e-14 ? rL : sub(rL, mul(v2, (2 / c2) * dot(v2, rL)));
    N.push(norm(rn)); B.push(cross(T[i + 1], N[i + 1]));
  }
  return { T, N, B };
}

class Parte {
  constructor() { this.pos = new ListaF(1 << 14); this.nor = new ListaF(1 << 14); this.uv = new ListaF(1 << 13); this.cor = new ListaF(1 << 14); this.idx = new ListaI(1 << 15); }
  get nv() { return this.pos.n / 3; }
  v(p, n, u, v, c) { this.pos.push3(p[0], p[1], p[2]); this.nor.push3(n[0], n[1], n[2]); this.uv.push2(u, v); this.cor.push3(c[0], c[1], c[2]); return this.pos.n / 3 - 1; }
  anexar(m, tri) { // anexa malha pronta (ex.: SDF), opcionalmente só alguns triângulos
    const base = this.nv, mapa = new Int32Array(m.position.length / 3).fill(-1);
    for (const t of tri) for (let k = 0; k < 3; k++) {
      const a = m.index[t * 3 + k];
      if (mapa[a] < 0) { mapa[a] = this.nv; this.v([m.position[a * 3], m.position[a * 3 + 1], m.position[a * 3 + 2]], [m.normal[a * 3], m.normal[a * 3 + 1], m.normal[a * 3 + 2]], m.uv[a * 2], m.uv[a * 2 + 1], [m.color[a * 3], m.color[a * 3 + 1], m.color[a * 3 + 2]]); }
    }
    for (const t of tri) this.idx.push3(mapa[m.index[t * 3]], mapa[m.index[t * 3 + 1]], mapa[m.index[t * 3 + 2]]);
    return base;
  }
  final() {
    if (!this.idx.n) return null;
    return { position: this.pos.final(), normal: this.nor.final(), uv: this.uv.final(), color: this.cor.final(), index: this.idx.final() };
  }
}

/** Reveste uma cadeia com um tubo. op.resolucao controla segmentos radiais e subdivisão; colar engrossa a inserção. */
function tubo(parte, esq, cad, op, cfg, recorteY) {
  const nos = esq.nos;
  let P = cad.nos.map(i => nos[i].p), R = cad.nos.map(i => nos[i].r), RY = cad.aleta ? cad.nos.map(i => nos[i].ry || nos[i].r) : null;
  if (cad.pai >= 0) { R[0] = R[1]; if (RY) RY[0] = RY[1]; }
  const rPai = cad.pai >= 0 ? nos[cad.pai].r : 0;
  // corte do modo híbrido: começa um ponto antes de sair da região fundida
  let inicioEscondido = cad.pai >= 0;
  if (recorteY != null) {
    let k = 0;
    while (k < P.length - 1 && P[k + 1][1] < recorteY) k++;
    if (k > 0) { P = P.slice(k); R = R.slice(k); if (RY) RY = RY.slice(k); inicioEscondido = true; }
    if (P.length < 2) return 0;
  }
  // poda por LOD: cadeias muito finas somem (as folhas que elas sustentam continuam)
  const rMax = Math.max(...R);
  if (rMax < cfg.raioMinimo && cad.tipo !== TIPO.TRONCO) return 0;
  // decimação de pontos em resoluções baixas
  if (cfg.passoPontos > 1 && P.length > 3) {
    const n0 = P.length, keep = (_, i) => i === 0 || i === n0 - 1 || i % cfg.passoPontos === 0;
    P = P.filter(keep); R = R.filter(keep); if (RY) RY = RY.filter(keep);
  }
  ({ P, R, RY } = suavizar(P, R, RY, cfg.subdiv));
  const n = P.length;
  // segmentos radiais proporcionais à raiz do raio (troncos redondos, gravetos baratos)
  let S = clamp(Math.round(cfg.radial * Math.sqrt(Math.max(rMax, 1e-4) / cfg.raioRef)), cfg.radialMin, cfg.radial);
  if (cfg.nervuras > 0) S = Math.max(S, Math.round(cfg.nervuras * (cfg.radial >= 8 ? 4 : 2)));
  const N0 = cad.aleta ? null : null;
  let { T, N, B } = quadrosPTF(P, N0);
  if (cad.aleta) { // sapopema: seção alta alinhada à vertical
    N = T.map(t => { const h = cross([0, 1, 0], t); return len(h) > 1e-4 ? norm(h) : perpendicular(t); });
    B = T.map((t, i) => norm(cross(t, N[i])));
  }
  // comprimento de arco e colar
  const s = [0];
  for (let i = 1; i < n; i++) s.push(s[i - 1] + dist(P[i], P[i - 1]));
  if (inicioEscondido && cad.pai >= 0 && cfg.colar > 0) {
    const rc = R[Math.min(1, n - 1)];
    for (let i = 0; i < n; i++) {
      const fora = Math.max(0, s[i] - rPai * 0.55), queda = rPai * 0.8 + rc * 1.5;
      const inch = cfg.colar * Math.min(2.2, rPai / Math.max(rc, 1e-4)) * 0.35;
      R[i] *= 1 + inch * Math.exp(-fora / queda);
      if (RY) RY[i] *= 1 + inch * Math.exp(-fora / queda);
    }
  }
  const r0 = Math.max(R[0], 1e-4), voltas = Math.max(1, Math.round((2 * Math.PI * r0) / cfg.escalaTextura)), escV = voltas / (2 * Math.PI * r0);
  const nerv = cfg.nervuras, prof = cfg.profNervura;
  const tint = cfg.cor, base = parte.nv;
  const ring = S + 1;
  for (let i = 0; i < n; i++) {
    const dr = (R[Math.min(n - 1, i + 1)] - R[Math.max(0, i - 1)]) / Math.max(1e-6, s[Math.min(n - 1, i + 1)] - s[Math.max(0, i - 1)]);
    const y = P[i][1];
    const ao = (0.6 + 0.4 * smooth(-0.25, Math.max(0.6, cfg.alturaRef * 0.08), y)) * (inicioEscondido ? 0.88 + 0.12 * smooth(0, rPai * 3 + 0.2, s[i]) : 1);
    const c = [tint[0] * ao, tint[1] * ao, tint[2] * ao];
    for (let j = 0; j <= S; j++) {
      const a = (j / S) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      let rr = R[i], rp = 0;
      if (nerv > 0) { // costelas (mandacaru): r(a) = r·(1 − p·(½ − ½cos(k·a)))
        const f = 0.5 - 0.5 * Math.cos(nerv * a);
        rr = R[i] * (1 - prof * Math.pow(f, 0.7));
        rp = -R[i] * prof * 0.7 * Math.pow(Math.max(f, 1e-4), -0.3) * 0.5 * nerv * Math.sin(nerv * a);
      }
      const rx = rr, ry = RY ? RY[i] * (rr / R[i]) : rr;
      const e = [N[i][0] * ca + B[i][0] * sa, N[i][1] * ca + B[i][1] * sa, N[i][2] * ca + B[i][2] * sa];
      const e1 = [-N[i][0] * sa + B[i][0] * ca, -N[i][1] * sa + B[i][1] * ca, -N[i][2] * sa + B[i][2] * ca];
      const p = [P[i][0] + N[i][0] * ca * rx + B[i][0] * sa * ry, P[i][1] + N[i][1] * ca * rx + B[i][1] * sa * ry, P[i][2] + N[i][2] * ca * rx + B[i][2] * sa * ry];
      // normal: gradiente da elipse/costela no plano do anel, inclinada pelo afunilamento ao longo do eixo
      let nn = RY ? norm(add(mul(N[i], ca / Math.max(rx, 1e-5)), mul(B[i], sa / Math.max(ry, 1e-5)))) : norm(sub(mul(e, rr), mul(e1, rp)));
      nn = norm(sub(nn, mul(T[i], dr)));
      parte.v(p, nn, (j / S) * voltas, s[i] * escV, c);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < S; j++) {
    const a = base + i * ring + j, b = a + ring;
    parte.idx.push3(a, b, a + 1); parte.idx.push3(a + 1, b, b + 1);
  }
  // tampa da ponta (fecha gravetos e raízes) e da base quando o tubo nasce no chão
  const tampa = (i, sentido) => {
    const centro = madd(P[i], T[i], sentido * R[i] * 0.4), c0 = parte.v(centro, mul(T[i], sentido), 0.5, s[i] * escV, [tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8]);
    for (let j = 0; j < S; j++) { const a = base + i * ring + j; if (sentido > 0) parte.idx.push3(a, c0, a + 1); else parte.idx.push3(a, a + 1, c0); }
  };
  tampa(n - 1, 1);
  if (!inicioEscondido) tampa(0, -1);
  return (n - 1) * S * 2;
}

// ---------------------------------------------------------------------------------------------------------------
// Folhas
// ---------------------------------------------------------------------------------------------------------------
export const ATLAS_FOLHAS = ['oval', 'lanceolada', 'composta', 'grande', 'acicular', 'flor', 'bromelia', 'escama', 'ramo-oval', 'ramo-lanceolada', 'ramo-composta', 'ramo-grande', 'ramo-flor', 'ramo-acicular', 'ramo-escama', 'vazio'];
const slotUV = forma => { const i = Math.max(0, ATLAS_FOLHAS.indexOf(forma)); return [(i % 4) * 0.25, Math.floor(i / 4) * 0.25]; };

function cartao(parte, B, a, n, comp, larg, forma, cor, centro, dome, dobras) {
  const b = norm(cross(n, a)), [u0, v0] = slotUV(forma);
  const linhas = dobras ? 3 : 2, base = parte.nv;
  for (let l = 0; l < linhas; l++) {
    const t = l / (linhas - 1);
    // nervura central levemente arqueada (folhas maiores pendem na ponta)
    const c = madd(madd(B, a, comp * t), n, -comp * 0.14 * t * t * (dobras ? 1 : 0));
    for (let k = 0; k < 2; k++) {
      const sgn = k ? 0.5 : -0.5, p = madd(c, b, larg * sgn);
      let nn = n;
      if (dome > 0) nn = norm(add(mul(n, 1 - dome), mul(norm(sub(p, centro)), dome)));
      parte.v(p, nn, u0 + 0.003 + (k ? 0.244 : 0), v0 + 0.003 + t * 0.244, cor);
    }
  }
  for (let l = 0; l < linhas - 1; l++) { const a0 = base + l * 2; parte.idx.push3(a0, a0 + 1, a0 + 2); parte.idx.push3(a0 + 1, a0 + 3, a0 + 2); }
}

function folhas(parte, esq, op, rnd, cfg, info) {
  const F = op.folhas, nos = esq.nos;
  if (!(F.densidade > 0)) return 0;
  const H = op.altura, rLim = op.raioPonta * (1.6 + 6 * F.distribuicao), hMin = op.alturaFuste * H * 0.55;
  const cand = [];
  for (let i = 0; i < nos.length; i++) {
    const no = nos[i];
    const ok = (ehArvore(no.tipo) && no.r <= rLim && no.p[1] > hMin) || (no.tipo === TIPO.CIPO && op.cipos.folhas && no.p[1] > H * 0.25 && rnd.chance(0.35));
    if (ok) cand.push(i);
  }
  if (!cand.length) return 0;
  // centro e raio da copa (para normais em cúpula e escurecimento interno)
  let cx = 0, cy = 0, cz = 0;
  for (const i of cand) { cx += nos[i].p[0]; cy += nos[i].p[1]; cz += nos[i].p[2]; }
  const centro = [cx / cand.length, cy / cand.length, cz / cand.length];
  let rc = 0;
  for (const i of cand) rc = Math.max(rc, dist(nos[i].p, centro));
  info.centroCopa = centro; info.raioCopa = rc;
  const cacho = F.cacho !== false, forma = cacho && !String(F.forma).startsWith('ramo-') ? 'ramo-' + F.forma : F.forma;
  // Cada nó tem a sua própria sequência aleatória e cada folha um sorteio fixo de permanência: os LODs mantêm um
  // subconjunto das MESMAS folhas do LOD0 (maiores), em vez de sortear outras — a silhueta se conserva entre níveis.
  const por = F.densidade * (cacho ? 0.9 : 2.2), tam = F.tamanho * (cacho ? (F.tamanhoCacho ?? 4.5) : 1), asp = cacho ? 0.42 : (F.aspecto ?? 0.45);
  const manter = Math.min(1, cfg.folhasFator), escalaLOD = cfg.folhasEscala, semente = cfg.semente >>> 0;
  let total = 0;
  for (const i of cand) {
    const no = nos[i], dirRamo = no.pai >= 0 ? norm(sub(no.p, nos[no.pai].p)) : [0, 1, 0];
    const rn = new Aleatorio(hash(semente, i));
    let m = Math.floor(por) + (rn.chance(por - Math.floor(por)) ? 1 : 0);
    if (!no.f.length) m += Math.round(por * 0.6); // pontas mais cheias
    const prof = dist(no.p, centro) / Math.max(rc, 1e-3), ao = 0.45 + 0.55 * smooth(0.15, 1, prof);
    for (let k = 0; k < m; k++) {
      const fora = norm(sub(no.p, centro));
      let a = norm(add(add(mul(dirRamo, 0.55), mul(rn.esfera(), 0.75)), add(mul([0, 1, 0], F.fototropismo ?? 0.25), mul(fora, 0.35))));
      if (F.pendentes) a = norm(add(a, [0, -F.pendentes, 0]));
      let n = norm(cross(a, cross([0, 1, 0], a)));
      if (len(n) < 0.5 || isNaN(n[0])) n = perpendicular(a);
      n = norm(girar(n, a, rn.sinal() * 0.9));
      if (n[1] < 0) n = mul(n, -1);
      const s0 = tam * rn.range(0.75, 1.25), B = madd(no.p, rn.esfera(), s0 * 0.15);
      const v = 1 + (F.variacao ?? 0.15) * rn.sinal(), j1 = rn.next(), j2 = rn.next(), fica = rn.next() < manter;
      if (!fica) continue;
      const s = s0 * escalaLOD;
      const cor = F.cor.map((x, q) => x * v * ao * (q === 1 ? 1 : 0.97 + 0.06 * (q ? j2 : j1)));
      cartao(parte, B, a, n, s, s * asp * 2, forma, cor, centro, cfg.dome * (F.dome ?? 0.6), cfg.dobras && s > 0.08);
      total++;
    }
  }
  // epífitas (bromélias) no dorso dos galhos grossos
  const nEp = Math.round((op.epifitas || 0) * cfg.folhasFator);
  if (nEp) {
    const sup = nos.map((x, i) => i).filter(i => { const no = nos[i]; if (no.tipo !== TIPO.GALHO || no.r < op.raioTronco * 0.18 || no.pai < 0) return false; const d = norm(sub(no.p, nos[no.pai].p)); return Math.abs(d[1]) < 0.75; });
    for (let e = 0; e < nEp && sup.length; e++) {
      const no = nos[sup[rnd.int(0, sup.length - 1)]], B = [no.p[0], no.p[1] + no.r * 0.85, no.p[2]];
      const nl = 12, tamB = 0.32 * rnd.range(0.7, 1.3), cor = rnd.chance(0.5) ? [0.42, 0.5, 0.18] : [0.55, 0.28, 0.2];
      for (let l = 0; l < nl; l++) {
        const ang = (l / nl) * Math.PI * 2 + rnd.next() * 0.3, incl = rnd.range(0.25, 0.9);
        const a = norm([Math.cos(ang) * Math.cos(incl), Math.sin(incl), Math.sin(ang) * Math.cos(incl)]);
        const n = norm(cross(a, [-Math.sin(ang), 0, Math.cos(ang)]));
        cartao(parte, B, a, n[1] < 0 ? mul(n, -1) : n, tamB, tamB * 0.18, 'bromelia', cor, B, 0.3, true);
        total++;
      }
    }
  }
  return total;
}

// ---------------------------------------------------------------------------------------------------------------
// Montagem das partes, inclusive o modo fundido
// ---------------------------------------------------------------------------------------------------------------
/** Primitivas do SDF por cadeia: cones arredondados entre nós consecutivos; sapopemas viram lâminas verticais. */
function primitivas(esq, filtro) {
  const nos = esq.nos, out = [];
  cadeias(esq).forEach((cad, ci) => {
    for (let s = 1; s < cad.nos.length; s++) {
      const pa = nos[cad.nos[s - 1]], no = nos[cad.nos[s]];
      if (!filtro(no, pa)) continue;
      // o primeiro segmento nasce no centro do pai com o raio do filho (o mínimo suave faz a concordância)
      const ra = s === 1 && cad.pai >= 0 ? no.r : pa.r;
      if (no.aleta) {
        const hA = s === 1 && cad.pai >= 0 ? no.ry : (pa.ry || pa.r), hB = no.ry;
        out.push({ a: [pa.p[0], (s === 1 ? no.p[1] : pa.p[1]), pa.p[2]], b: no.p, ra: no.r, rb: no.r, h: [Math.max(0, hA - no.r), Math.max(0, hB - no.r)], tipo: no.tipo, cadeia: ci });
        continue;
      }
      out.push({ a: pa.p, b: no.p, ra, rb: no.r, tipo: no.tipo, cadeia: ci });
    }
  });
  return out;
}

const PARTES = ['tronco', 'galhos', 'raizes', 'cipos', 'folhas'];

/**
 * @param cfg detalhe: {resolucao, folhasFator, folhasEscala, raioMinimo, sdf}
 */
export function construirMalha(esq, op, seed, cfg) {
  const t0 = performance.now(), M = op.malha, res = Math.max(0.1, (M.resolucao ?? 1) * (cfg.resolucao ?? 1));
  const partes = Object.fromEntries(PARTES.map(k => [k, new Parte()]));
  const info = { cadeias: 0, trisTubos: 0, ms: {} };
  const H = op.altura, alturaRegiao = M.alturaRegiaoSDF * H;
  let modo = M.modo;
  if (cfg.sdf === false && modo === 'hibrido') modo = 'tubos';
  const corCasca = op.casca.cor, corRaiz = op.casca.corRaiz || corCasca, corCipo = op.cipos.cor || [0.32, 0.28, 0.16];
  const tcfg = {
    radial: Math.max(3, Math.round(14 * res)), radialMin: res < 0.5 ? 3 : 4, raioRef: op.raioTronco,
    subdiv: res >= 1.4 ? 3 : res >= 0.7 ? 2 : 1, passoPontos: res < 0.35 ? 3 : res < 0.6 ? 2 : 1,
    colar: M.colar, escalaTextura: op.casca.escalaTextura ?? 0.6, nervuras: op.casca.nervuras || 0, profNervura: op.casca.profundidadeNervura ?? 0.22,
    raioMinimo: cfg.raioMinimo ?? 0, alturaRef: H,
  };
  // ---------- SDF ----------
  let recorteY = null, sdfInfo = null;
  if (modo === 'hibrido' || modo === 'sdf') {
    const total = modo === 'sdf';
    const filtro = total ? (no) => no.tipo !== TIPO.CIPO && (no.tipo === TIPO.TRONCO || !(no.r < tcfg.raioMinimo)) : (no, pa) => no.tipo !== TIPO.CIPO && !no.respiradouro && no.p[1] < alturaRegiao + no.r && pa.p[1] < alturaRegiao + pa.r * 2 && (no.tipo === TIPO.TRONCO || no.r > op.raioTronco * 0.08 || no.aleta);
    const prims = primitivas(esq, filtro);
    const caixa = esq.caixa();
    const regiao = total ? null : { mn: [caixa.mn[0] - 1, -2, caixa.mn[2] - 1], mx: [caixa.mx[0] + 1, alturaRegiao, caixa.mx[2] + 1] };
    const voxel = (M.voxel || (total ? Math.max(op.raioPonta * 0.9, H * 0.004) : op.raioTronco / 5)) / Math.sqrt(res);
    const m = malhaSDF(prims, { voxel: M.voxel ? M.voxel / Math.sqrt(res) : voxel, maxVoxels: (M.maxVoxels ?? 2.2e6) * Math.min(1, res), suavizacao: M.suavizacaoSDF, suavizacaoMin: total ? op.raioPonta * 0.3 : 0, raioMinimoVoxel: total ? (M.raioMinimoVoxel ?? 0.9) : 0, regiao, topo: total ? null : { y: alturaRegiao, faixa: Math.max(voxel * 3, op.raioTronco * 0.6) }, escalaUV: 1 / (op.casca.escalaTextura ?? 0.6) });
    if (m) {
      // separa os triângulos fundidos por tipo da primitiva mais próxima
      const porParte = Object.fromEntries(PARTES.map(k => [k, []]));
      for (let t = 0; t < m.index.length / 3; t++) porParte[PARTE_DO_TIPO[m.tipoVert[m.index[t * 3]]]].push(t);
      for (const k of PARTES) if (porParte[k].length) {
        const cor = k === 'raizes' ? corRaiz : corCasca;
        // a cor do SDF é só oclusão: tinge com a cor da casca
        const mm = { ...m, color: m.color.map((v, i) => v * cor[i % 3]) };
        partes[k].anexar(mm, porParte[k]);
      }
      sdfInfo = { voxel: m.voxel, dims: m.dims, triangulos: m.index.length / 3, avaliacoes: m.avaliacoes, ms: m.ms };
      if (!total) recorteY = alturaRegiao - Math.max(m.voxel * 2, op.raioTronco * 0.3);
    } else if (!total) modo = 'tubos';
  }
  const tSdf = performance.now();
  // ---------- tubos ----------
  if (modo !== 'sdf' || true) {
    for (const cad of cadeias(esq)) {
      const t = cad.tipo;
      if (modo === 'sdf' && t !== TIPO.CIPO) continue;
      const cor = t === TIPO.CIPO ? corCipo : (t === TIPO.RAIZ || t === TIPO.AEREA) ? corRaiz : corCasca;
      // no híbrido, cadeias inteiramente dentro da região fundida não viram tubo
      let rec = null;
      if (recorteY != null && t !== TIPO.CIPO) {
        const nos = cad.nos.map(i => esq.nos[i]);
        const dentro = nos.every(n => n.p[1] < recorteY + n.r) && (t === TIPO.TRONCO || n0r(nos) > op.raioTronco * 0.08 || nos[nos.length - 1].aleta);
        const respir = nos[nos.length - 1].respiradouro;
        if (dentro && !respir) continue;
        if (!respir) rec = recorteY;
      }
      const tris = tubo(partes[PARTE_DO_TIPO[t]], esq, cad, op, { ...tcfg, cor, nervuras: t === TIPO.TRONCO || t === TIPO.GALHO ? tcfg.nervuras : 0, colar: t === TIPO.CIPO ? 0 : tcfg.colar }, rec);
      if (tris) { info.cadeias++; info.trisTubos += tris; }
    }
  }
  const tTubos = performance.now();
  // ---------- folhas ----------
  const rnd = new Aleatorio(seed ^ 0x51f0);
  info.folhas = folhas(partes.folhas, esq, op, rnd, { folhasFator: cfg.folhasFator ?? 1, folhasEscala: cfg.folhasEscala ?? 1, dome: 1, dobras: res >= 0.9, semente: seed }, info);
  const tFolhas = performance.now();
  const out = {};
  for (const k of PARTES) { const f = partes[k].final(); if (f) out[k] = f; }
  info.modo = modo; info.sdf = sdfInfo;
  info.ms = { sdf: tSdf - t0, tubos: tTubos - tSdf, folhas: tFolhas - tTubos };
  return { partes: out, info };
}

function n0r(nos) { let m = 0; for (const n of nos) m = Math.max(m, n.r); return m; }
