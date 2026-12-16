// Viniverso · Esqueleto: o grafo de ramificação (nós com posição, raio, pai e tipo) e os três algoritmos que o crescem:
// colonização do espaço (Runions et al., 2007), L-system paramétrico (Prusinkiewicz & Lindenmayer, 1990) e um modelo
// recursivo no espírito de Weber & Penn (1995). A malha não é feita aqui: ver malha.js e sdf.js.
import { Aleatorio, Grade, add, sub, mul, madd, norm, len, dist, dot, cross, girar, inclinar, perpendicular, clamp, smooth, DEG } from './base.js';

export const TIPO = { TRONCO: 0, GALHO: 1, RAIZ: 2, AEREA: 3, CIPO: 4 };
export const PARTE_DO_TIPO = ['tronco', 'galhos', 'raizes', 'raizes', 'cipos'];

export class Esqueleto {
  constructor() { this.nos = []; }
  /** Acrescenta um nó. Filhos sempre têm índice maior que o pai (ordem topológica garantida). */
  add(p, pai = -1, tipo = TIPO.GALHO, extra) {
    const i = this.nos.length;
    const n = { p, pai, f: [], r: 0, tipo, ordem: 0, w: 1, fixo: false };
    if (extra) Object.assign(n, extra);
    this.nos.push(n);
    if (pai >= 0) this.nos[pai].f.push(i);
    return i;
  }
  get tamanho() { return this.nos.length; }
  /** Caixa envolvente dos nós (opcionalmente só de alguns tipos). */
  caixa(tipos) {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (const n of this.nos) {
      if (tipos && !tipos.includes(n.tipo)) continue;
      for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], n.p[k] - n.r); mx[k] = Math.max(mx[k], n.p[k] + n.r); }
    }
    return { mn, mx };
  }
}

const ehArvore = t => t === TIPO.TRONCO || t === TIPO.GALHO;

// ---------------------------------------------------------------------------------------------------------------
// Copa: amostragem dos pontos de atração
// ---------------------------------------------------------------------------------------------------------------
/** Testa se (x,y,z) está dentro da forma da copa. `c` = {forma, cy, R, H, lobos[]} */
function dentroDaCopa(c, x, y, z) {
  const dy = y - c.cy;
  switch (c.forma) {
    case 'guardachuva': { // copa larga e achatada, mais densa em cima (acácias da Caatinga, emergentes da Mata Atlântica)
      if (dy < -c.H * 0.45) return false;
      const t = (dy + c.H * 0.45) / (c.H * 1.45), rr = c.R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1.15), 2.2)));
      return x * x + z * z <= rr * rr && dy <= c.H;
    }
    case 'cone': { const t = (dy + c.H) / (2 * c.H); if (t < 0 || t > 1) return false; const rr = c.R * (1 - t); return x * x + z * z <= rr * rr; }
    case 'coluna': return Math.abs(dy) <= c.H && x * x + z * z <= c.R * c.R * 0.25;
    case 'leque': return Math.abs(z) <= c.R * 0.06 && x * x + dy * dy <= c.R * c.R && y >= c.base; // gorgônia
    case 'cupula': return x * x + y * y + z * z <= c.R * c.R && y >= c.base && x * x + y * y + z * z >= c.R * c.R * 0.15; // coral
    case 'toro': { const q = Math.hypot(x, dy) - c.R * 0.65; return q * q + z * z <= (c.R * 0.3) ** 2; }
    case 'irregular': {
      for (const l of c.lobos) { const ex = (x - l[0]) / l[3], ey = (y - l[1]) / (l[3] * 0.8), ez = (z - l[2]) / l[3]; if (ex * ex + ey * ey + ez * ez <= 1) return true; }
      return false;
    }
    default: { const ex = x / c.R, ey = dy / c.H, ez = z / c.R; return ex * ex + ey * ey + ez * ez <= 1; } // elipsoide
  }
}

export function prepararCopa(op, rnd) {
  const H = op.altura, fuste = op.alturaFuste * H;
  const c = { forma: op.copa.forma, R: op.copa.raio * H, H: Math.max(0.05, (H - fuste) * 0.5 * op.copa.altura / 0.6), base: op.copa.base ?? 0 };
  c.cy = H - c.H;
  if (c.forma === 'cupula' || c.forma === 'toro' || c.forma === 'leque') { c.cy = c.forma === 'toro' ? H * 0.5 : 0; c.R = op.copa.raio * H; }
  if (c.forma === 'irregular') {
    c.lobos = [];
    const n = Math.max(2, op.copa.lobos || 4);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd.sinal() * 0.6, d = c.R * rnd.range(0.25, 0.6);
      c.lobos.push([Math.cos(a) * d, c.cy + rnd.sinal() * c.H * 0.35, Math.sin(a) * d, c.R * rnd.range(0.45, 0.7)]);
    }
    c.lobos.push([0, c.cy + c.H * 0.2, 0, c.R * 0.6]);
  }
  return c;
}

function amostrarCopa(c, n, distribuicao, rnd) {
  const pts = [];
  // caixa de amostragem
  let x0 = -c.R, x1 = c.R, y0 = c.cy - c.H, y1 = c.cy + c.H, z0 = -c.R, z1 = c.R;
  if (c.forma === 'cupula' || c.forma === 'leque') { y0 = 0; y1 = c.R; }
  if (c.forma === 'toro') { y0 = c.cy - c.R; y1 = c.cy + c.R; }
  if (c.forma === 'irregular') { for (const l of c.lobos) { x0 = Math.min(x0, l[0] - l[3]); x1 = Math.max(x1, l[0] + l[3]); y0 = Math.min(y0, l[1] - l[3]); y1 = Math.max(y1, l[1] + l[3]); z0 = Math.min(z0, l[2] - l[3]); z1 = Math.max(z1, l[2] + l[3]); } }
  const s = clamp((distribuicao - 0.5) * 2, -1, 1);
  let tent = 0;
  while (pts.length < n && tent < n * 80) {
    tent++;
    const x = rnd.range(x0, x1), y = rnd.range(y0, y1), z = rnd.range(z0, z1);
    if (!dentroDaCopa(c, x, y, z)) continue;
    const h = (y - y0) / Math.max(1e-6, y1 - y0); // 0 embaixo, 1 em cima
    if (rnd.next() * 2 > 1 + s * (2 * h - 1)) continue; // distribuição vertical dos galhos
    pts.push([x, y, z]);
  }
  return pts;
}

// ---------------------------------------------------------------------------------------------------------------
// Algoritmo 1: colonização do espaço
// ---------------------------------------------------------------------------------------------------------------
function crescerTroncos(esq, op, rnd, ruido) {
  const H = op.altura, fuste = Math.max(0.05, op.alturaFuste * H), passo = op.passo, topos = [];
  const k = Math.max(1, op.troncos | 0);
  const base = esq.add([0, 0, 0], -1, TIPO.TRONCO);
  for (let t = 0; t < k; t++) {
    const a = (t / k) * Math.PI * 2 + rnd.sinal() * 0.5;
    const abertura = k > 1 ? op.aberturaTroncos ?? 0.35 : 0;
    let d = norm([Math.cos(a) * (abertura + op.inclinacao), 1, Math.sin(a) * (abertura + op.inclinacao)]);
    if (k === 1) { const b = rnd.range(0, Math.PI * 2); d = norm([Math.cos(b) * op.inclinacao, 1, Math.sin(b) * op.inclinacao]); }
    let p = [0, 0, 0], cur = base;
    const alvo = fuste * (k > 1 ? rnd.range(0.7, 1.05) : 1);
    const nseg = Math.max(2, Math.ceil(alvo / passo));
    for (let i = 1; i <= nseg; i++) {
      const q = madd([0, 0, 0], d, 1);
      // o fuste segue a direção com um leve serpentear de baixa frequência (tortuosidade é aplicada depois, em deformar)
      const w = ruido(p[0] * 0.3 + t * 7.1, p[1] * 0.25, p[2] * 0.3) * 0.12;
      d = norm([q[0] + w, q[1], q[2] - w]);
      d = inclinar(d, [0, 1, 0], k > 1 ? 0.04 : 0.08);
      p = madd(p, d, alvo / nseg);
      cur = esq.add(p, cur, TIPO.TRONCO);
    }
    topos.push(cur);
  }
  return topos;
}

export function colonizacao(esq, op, rnd, ruido) {
  crescerTroncos(esq, op, rnd, ruido);
  const c = prepararCopa(op, rnd);
  const nPts = Math.round(op.pontos * op.ramos);
  const pts = amostrarCopa(c, nPts, op.distribuicao, rnd);
  const vivo = new Uint8Array(pts.length).fill(1);
  const Di = op.influencia * op.altura, Dk = op.morte * op.altura, passo = op.passo;
  const grade = new Grade(Di);
  for (let i = 0; i < esq.nos.length; i++) grade.inserir(esq.nos[i].p, i);
  const trop = op.tropismo || [0, 0, 0];
  let vivos = pts.length;
  // se a copa estiver fora do alcance dos topos dos fustes, os fustes sobem até que algum ponto os enxergue
  // (sem isso, copas altas como a guarda-chuva das emergentes nunca começam a crescer)
  const alcance = i => { let ok = false; const p = esq.nos[i].p; for (const P of pts) { const dx = P[0] - p[0], dy = P[1] - p[1], dz = P[2] - p[2]; if (dx * dx + dy * dy + dz * dz < Di * Di * 0.8) { ok = true; break; } } return ok; };
  const topos = esq.nos.map((n, i) => i).filter(i => !esq.nos[i].f.length);
  for (const t of topos) {
    let cur = t, k = 0;
    while (!alcance(cur) && k++ < 400 && esq.nos[cur].p[1] < op.altura) {
      const pai = esq.nos[esq.nos[cur].pai];
      const d = norm(inclinar(norm(sub(esq.nos[cur].p, pai.p)), [0, 1, 0], 0.15));
      const q = madd(esq.nos[cur].p, d, passo);
      cur = esq.add(q, cur, TIPO.TRONCO);
      grade.inserir(q, cur);
    }
  }
  for (let it = 0; it < op.iteracoes && vivos > 0; it++) {
    const acc = new Map();
    for (let a = 0; a < pts.length; a++) {
      if (!vivo[a]) continue;
      const P = pts[a];
      let best = -1, bd = Di * Di;
      grade.vizinhos(P, Di, i => { const p = esq.nos[i].p, dx = P[0] - p[0], dy = P[1] - p[1], dz = P[2] - p[2], dd = dx * dx + dy * dy + dz * dz; if (dd < bd) { bd = dd; best = i; } });
      if (best < 0) continue;
      if (bd < Dk * Dk) { vivo[a] = 0; vivos--; continue; }
      const p = esq.nos[best].p, l = Math.sqrt(bd);
      let s = acc.get(best);
      if (!s) acc.set(best, s = [0, 0, 0, 0]);
      s[0] += (P[0] - p[0]) / l; s[1] += (P[1] - p[1]) / l; s[2] += (P[2] - p[2]) / l; s[3]++;
    }
    if (!acc.size) break;
    let cresceu = 0;
    for (const [i, s] of acc) {
      const no = esq.nos[i];
      let d = [s[0] + trop[0] * s[3], s[1] + trop[1] * s[3], s[2] + trop[2] * s[3]];
      if (len(d) < 1e-3 * s[3]) d = rnd.esfera();
      d = norm(madd(norm(d), rnd.esfera(), op.jitter));
      const q = madd(no.p, d, passo);
      // evita nós duplicados (o problema clássico de um nó puxado igualmente por dois pontos)
      let dup = false;
      for (const fi of no.f) if (dist(esq.nos[fi].p, q) < passo * 0.25) { dup = true; break; }
      if (dup) continue;
      if (no.f.length >= 4 && no.tipo === TIPO.GALHO) continue;
      const j = esq.add(q, i, TIPO.GALHO);
      grade.inserir(q, j);
      cresceu++;
    }
    if (!cresceu) break;
  }
  return { copa: c, pontos: pts.length };
}

// ---------------------------------------------------------------------------------------------------------------
// Algoritmo 2: L-system paramétrico com tartaruga 3D
// ---------------------------------------------------------------------------------------------------------------
const SIMBOLOS = /[A-Za-z+\-&^\\/|\[\]!$~]/;

function dividirArgs(s) {
  const out = []; let d = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') d++;
    if (ch === ')') d--;
    if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Lê uma sequência de módulos: "F(1,0.2) [ &(30) A(l*.8) ]" → [{s, a:[expr...]}] */
export function lerModulos(txt) {
  const out = []; let i = 0;
  while (i < txt.length) {
    const ch = txt[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (!SIMBOLOS.test(ch)) throw Error(`Símbolo desconhecido no L-system: "${ch}"`);
    i++;
    let args = [];
    if (txt[i] === '(') {
      let d = 1, j = i + 1;
      while (j < txt.length && d > 0) { if (txt[j] === '(') d++; else if (txt[j] === ')') d--; j++; }
      if (d) throw Error('Parênteses sem fechar no L-system');
      args = dividirArgs(txt.slice(i + 1, j - 1));
      i = j;
    }
    out.push({ s: ch, a: args });
  }
  return out;
}

/** Compila regras "A(l,w) -> F(l,w) [ &(30) A(l*.8,w*.7) ]" (uma por linha; # comenta). */
export function compilarRegras(texto, constantes) {
  const regras = new Map();
  const nomesC = Object.keys(constantes), valoresC = nomesC.map(k => constantes[k]);
  for (const linha0 of texto.split('\n')) {
    const linha = linha0.replace(/#.*/, '').trim();
    if (!linha) continue;
    const m = linha.match(/^([A-Za-z])\s*(?:\(([^)]*)\))?\s*(?::\s*(.+?))?\s*->\s*(.*)$/);
    if (!m) throw Error('Regra inválida: ' + linha);
    const [, sim, params = '', cond, suc] = m;
    const nomes = params.split(',').map(s => s.trim()).filter(Boolean);
    const mods = lerModulos(suc);
    const corpo = 'return [' + mods.map(md => `{s:${JSON.stringify(md.s)},a:[${md.a.join(',')}]}`).join(',') + '];';
    const f = new Function(...nomesC, ...nomes, 'rnd', corpo).bind(null, ...valoresC);
    const c = cond ? new Function(...nomesC, ...nomes, 'rnd', 'return (' + cond + ');').bind(null, ...valoresC) : null;
    if (!regras.has(sim)) regras.set(sim, []);
    regras.get(sim).push({ n: nomes.length, f, c });
  }
  return regras;
}

export function expandirLSystem(axioma, regrasTxt, iteracoes, rnd, constantes = {}, limite = 250000) {
  const nomesC = Object.keys(constantes), valoresC = nomesC.map(k => constantes[k]);
  const r = () => rnd.next();
  let fita = lerModulos(axioma).map(m => ({ s: m.s, a: m.a.map(e => new Function(...nomesC, 'rnd', 'return (' + e + ');')(...valoresC, r)) }));
  const regras = compilarRegras(regrasTxt, constantes);
  for (let it = 0; it < iteracoes; it++) {
    const nova = [];
    for (const m of fita) {
      const rs = regras.get(m.s);
      let aplicada = false;
      if (rs) for (const regra of rs) {
        if (regra.n !== m.a.length) continue;
        if (regra.c && !regra.c(...m.a, r)) continue;
        for (const x of regra.f(...m.a, r)) nova.push(x);
        aplicada = true; break;
      }
      if (!aplicada) nova.push(m);
      if (nova.length > limite) throw Error(`L-system passou de ${limite} módulos; reduza as iterações`);
    }
    fita = nova;
  }
  return fita;
}

/** Interpreta a fita com a tartaruga, criando nós no esqueleto. F(l, raio?) cria segmentos; tropismo curva cada passo. */
export function tartaruga(esq, fita, op, rnd, ruido) {
  const ang = (op.lsystem.angulo ?? op.angulo) * DEG, passoMax = op.passo;
  const T = norm(op.lsystem.tropismo || [0, -1, 0]), e = op.lsystem.suscetibilidade ?? 0;
  let H = [0, 1, 0], L = [-1, 0, 0], U = [0, 0, 1], p = [0, 0, 0], w = op.raioTronco, no = esq.add([0, 0, 0], -1, TIPO.TRONCO), ramo = 0;
  const pilha = [];
  const rot = (eixo, a) => { H = norm(girar(H, eixo, a)); L = norm(girar(L, eixo, a)); U = norm(girar(U, eixo, a)); };
  for (const m of fita) {
    const a0 = m.a.length ? m.a[0] * DEG : ang;
    switch (m.s) {
      case 'F': case 'G': {
        const l = m.a.length ? m.a[0] : 1, raio = m.a.length > 1 ? m.a[1] : null;
        const n = Math.max(1, Math.ceil(l / passoMax));
        for (let k = 0; k < n; k++) {
          if (e) { const hxT = cross(H, T), s = len(hxT); if (s > 1e-6) rot(norm(hxT), e * s); }
          p = madd(p, H, l / n);
          no = esq.add(p, no, ramo ? TIPO.GALHO : TIPO.TRONCO, raio != null ? { r: raio, fixo: true } : null);
        }
        break;
      }
      case 'f': p = madd(p, H, m.a[0] ?? 1); break;
      case '+': rot(U, a0); break;
      case '-': rot(U, -a0); break;
      case '&': rot(L, a0); break;
      case '^': rot(L, -a0); break;
      case '\\': rot(H, a0); break;
      case '/': rot(H, -a0); break;
      case '|': rot(U, Math.PI); break;
      case '$': { L = norm(cross([0, 1, 0], H)); if (len(L) < 1e-3) L = perpendicular(H); U = norm(cross(H, L)); break; }
      case '~': { const d = rnd.esfera(); rot(norm(cross(H, d)), (m.a[0] ?? 5) * DEG * rnd.next()); break; }
      case '!': w = m.a[0] ?? w * 0.7; break;
      case '[': pilha.push({ H, L, U, p, w, no, ramo }); ramo++; break;
      case ']': ({ H, L, U, p, w, no, ramo } = pilha.pop()); break;
      default: break;
    }
  }
}

export function lsystem(esq, op, rnd, ruido) {
  const ls = op.lsystem;
  const fita = expandirLSystem(ls.axioma, ls.regras, ls.iteracoes, rnd, { round: Math.round, min: Math.min, max: Math.max, sqrt: Math.sqrt, pow: Math.pow, sin: Math.sin, cos: Math.cos, PI: Math.PI, ...(ls.constantes || {}), H: op.altura, R: op.raioTronco, N: op.ramos, A: op.angulo });
  tartaruga(esq, fita, op, rnd, ruido);
  return { modulos: fita.length };
}

// ---------------------------------------------------------------------------------------------------------------
// Algoritmo 3: recursivo paramétrico (Weber & Penn, simplificado)
// ---------------------------------------------------------------------------------------------------------------
function razaoForma(forma, t) {
  switch (forma) {
    case 'conica': return 0.2 + 0.8 * t;
    case 'esferica': return 0.2 + 0.8 * Math.sin(Math.PI * t);
    case 'hemisferica': return 0.2 + 0.8 * Math.sin(0.5 * Math.PI * t);
    case 'cilindrica': return 1;
    case 'chama': return t <= 0.7 ? t / 0.7 : (1 - t) / 0.3;
    case 'conica-invertida': return 1 - 0.8 * t;
    default: return 0.5 + 0.5 * t; // cilíndrica afunilada
  }
}

export function weberPenn(esq, op, rnd, ruido) {
  const wp = op.weberpenn, niveis = Math.min(wp.niveis, op.profundidade + 1);
  const raiz = esq.add([0, 0, 0], -1, TIPO.TRONCO);
  let total = 0;
  function haste(nivel, origem, dir, comp, pai, tParent) {
    const L = wp.nivel[Math.min(nivel, wp.nivel.length - 1)];
    const nseg = Math.max(2, Math.ceil(comp / op.passo));
    let d = dir, p = origem, no = pai;
    const eixoCurva = perpendicular(d);
    const nos = [];
    for (let s = 1; s <= nseg; s++) {
      const t = s / nseg;
      d = norm(girar(d, eixoCurva, (L.curva * DEG) / nseg + rnd.sinal() * (L.curvaVar * DEG) / nseg));
      if (nivel > 0) d = inclinar(d, op.curvatura >= 0 ? [0, 1, 0] : [0, -1, 0], Math.abs(op.curvatura) * 0.06 * t);
      p = madd(p, d, comp / nseg);
      no = esq.add(p, no, nivel === 0 ? TIPO.TRONCO : TIPO.GALHO);
      nos.push({ no, p, d, t });
      if (++total > 60000) return;
    }
    if (nivel + 1 >= niveis) return;
    const F = wp.nivel[Math.min(nivel + 1, wp.nivel.length - 1)];
    let nFilhos = Math.round(F.ramos * op.ramos * (nivel === 0 ? 1 : 0.6 + 0.8 * tParent));
    const inicio = nivel === 0 ? op.alturaFuste : 0.08;
    let giro = rnd.next() * Math.PI * 2;
    for (let k = 0; k < nFilhos; k++) {
      // distribuição: 0 concentra na base do trecho com galhos, 1 no topo
      const u = (k + rnd.next() * 0.8) / nFilhos;
      const ss = clamp((op.distribuicao - 0.5) * 2, -1, 1);
      const tt = inicio + (1 - inicio) * clamp(ss >= 0 ? Math.pow(u, 1 - ss * 0.65) : 1 - Math.pow(1 - u, 1 + ss * 0.65), 0, 0.97);
      const idx = clamp(Math.round(tt * nos.length) - 1, 0, nos.length - 1), base = nos[idx];
      giro += (wp.rotacao + rnd.sinal() * 25) * DEG;
      const ax = perpendicular(base.d);
      let cd = girar(ax, base.d, giro);
      const abertura = (op.angulo + rnd.sinal() * F.anguloVar) * DEG;
      cd = norm(add(mul(base.d, Math.cos(abertura)), mul(cd, Math.sin(abertura))));
      const forma = nivel === 0 ? razaoForma(wp.forma, 1 - (tt - inicio) / (1 - inicio + 1e-6)) : 1 - 0.5 * tt;
      const cc = comp * F.comprimento * forma * rnd.range(0.85, 1.15);
      if (cc < op.passo * 0.6) continue;
      haste(nivel + 1, base.p, cd, cc, base.no, tt);
    }
  }
  haste(0, [0, 0, 0], norm([rnd.sinal() * op.inclinacao, 1, rnd.sinal() * op.inclinacao]), op.altura * wp.troncoRelativo, raiz, 0);
  return { segmentos: total };
}

// ---------------------------------------------------------------------------------------------------------------
// Pós-processamento comum: raios (modelo de tubos), ordens, poda, tortuosidade e curvatura
// ---------------------------------------------------------------------------------------------------------------
/** Modelo de tubos (da Vinci / Shinozaki): r_pai^n = Σ r_filho^n. Mapeia para que a base tenha raioTronco e as pontas raioPonta. */
export function calcularRaios(esq, op) {
  const nos = esq.nos, n = op.expoenteRaio;
  for (let i = nos.length - 1; i >= 0; i--) {
    const no = nos[i];
    if (!ehArvore(no.tipo)) continue;
    let w = 0;
    for (const f of no.f) if (ehArvore(nos[f].tipo)) w += nos[f].w;
    no.w = w > 0 ? w : 1;
  }
  const W = nos[0].w, K = Math.pow(W, 1 / n) - 1;
  for (const no of nos) {
    if (!ehArvore(no.tipo) || no.fixo) continue;
    no.r = op.raioPonta + (op.raioTronco - op.raioPonta) * (K > 1e-9 ? (Math.pow(no.w, 1 / n) - 1) / K : 1);
    // alargamento da base do tronco (colo)
    if (no.tipo === TIPO.TRONCO) no.r *= 1 + (op.colo ?? 0.25) * Math.exp(-Math.max(0, no.p[1]) / (op.raioTronco * 2.5));
  }
  if (nos[0].fixo === false && nos[0].f.length) nos[0].r = Math.max(nos[0].r, nos[nos[0].f[0]].r);
}

/** Ordem de ramificação: o filho mais grosso continua a ordem do pai; os demais sobem um nível. */
export function calcularOrdens(esq) {
  const nos = esq.nos;
  for (let i = 0; i < nos.length; i++) {
    const no = nos[i];
    const fs = no.f.filter(f => nos[f].tipo === no.tipo || (ehArvore(no.tipo) && ehArvore(nos[f].tipo)));
    if (!fs.length) continue;
    let principal = fs[0];
    for (const f of fs) if (nos[f].w > nos[principal].w || (nos[f].w === nos[principal].w && nos[f].r > nos[principal].r)) principal = f;
    for (const f of no.f) {
      const fi = nos[f];
      if (!ehArvore(fi.tipo) || !ehArvore(no.tipo)) { fi.ordem = no.ordem + (f === principal ? 0 : 1); continue; }
      fi.ordem = f === principal ? no.ordem : no.ordem + 1;
      fi.principal = f === principal;
    }
  }
  for (const no of nos) if (ehArvore(no.tipo)) no.tipo = no.ordem === 0 ? TIPO.TRONCO : TIPO.GALHO;
}

/** Remove nós acima da profundidade máxima e nós órfãos; reindexa. */
export function podar(esq, maxOrdem, filtro) {
  const nos = esq.nos, manter = new Uint8Array(nos.length);
  for (let i = 0; i < nos.length; i++) {
    const no = nos[i];
    const ok = (no.pai < 0 || manter[no.pai]) && !(ehArvore(no.tipo) && no.ordem > maxOrdem) && (!filtro || filtro(no));
    manter[i] = ok ? 1 : 0;
  }
  const mapa = new Int32Array(nos.length).fill(-1), novo = [];
  for (let i = 0; i < nos.length; i++) if (manter[i]) { mapa[i] = novo.length; novo.push(nos[i]); }
  for (const no of novo) { no.pai = no.pai >= 0 ? mapa[no.pai] : -1; no.f = no.f.map(f => mapa[f]).filter(f => f >= 0); }
  esq.nos = novo;
}

function qEixo(e, a) { const s = Math.sin(a / 2); return [e[0] * s, e[1] * s, e[2] * s, Math.cos(a / 2)]; }
function qMul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
function qRot(q, v) { const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2]; return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x]; }

/**
 * Tortuosidade e curvatura como rotações acumuladas ao longo de cada cadeia (como uma tartaruga), preservando o
 * comprimento dos segmentos. O ruído é contínuo no espaço, então ramos vizinhos torcem de forma coerente.
 * curvatura > 0 ergue as pontas (fototropismo); < 0 as faz pender (gravitropismo), mais nos ramos finos.
 */
export function deformar(esq, op, ruido) {
  const nos = esq.nos, orig = nos.map(n => n.p), q = new Array(nos.length);
  const tort = op.tortuosidade, f = op.frequenciaTortuosidade / Math.max(0.5, op.altura * 0.1), curv = op.curvatura;
  if (!tort && !curv) return;
  q[0] = [0, 0, 0, 1];
  for (let i = 1; i < nos.length; i++) {
    const no = nos[i];
    if (no.pai < 0) { q[i] = [0, 0, 0, 1]; continue; }
    const pai = nos[no.pai], v = sub(orig[i], orig[no.pai]), l = len(v);
    let qi = q[no.pai];
    const arv = ehArvore(no.tipo);
    if (arv && tort) {
      const o = orig[i], peso = no.tipo === TIPO.TRONCO ? 0.45 : 1;
      const eixo = norm([ruido(o[0] * f + 11.3, o[1] * f, o[2] * f), ruido(o[0] * f, o[1] * f + 5.1, o[2] * f - 3.7) * 0.4, ruido(o[0] * f - 7.9, o[1] * f, o[2] * f + 2.2)]);
      const ang = tort * peso * 0.55 * ruido(o[0] * f * 1.7 + 3.3, o[1] * f * 1.7, o[2] * f * 1.7 - 9.1) * (l / Math.max(0.05, op.passo));
      qi = qMul(qEixo(eixo, ang), qi);
    }
    if (arv && curv && no.tipo === TIPO.GALHO) {
      const dir = norm(qRot(qi, v)), alvo = curv > 0 ? [0, 1, 0] : [0, -1, 0];
      const ax = cross(dir, alvo), s = len(ax);
      if (s > 1e-4) {
        const fino = clamp(op.raioTronco * 0.35 / Math.max(no.r, 1e-3), 0.3, 3);
        qi = qMul(qEixo(norm(ax), Math.min(Math.asin(Math.min(1, s)), Math.abs(curv) * 0.05 * fino * (l / Math.max(0.05, op.passo)))), qi);
      }
    }
    q[i] = qi;
    no.p = add(pai.p, arv ? qRot(qi, v) : v);
  }
}

/** Escala o esqueleto para que a altura acima do solo seja exatamente `altura` (raios escalam junto). */
export function normalizarAltura(esq, altura) {
  let my = 0;
  for (const n of esq.nos) if (ehArvore(n.tipo)) my = Math.max(my, n.p[1] + n.r);
  if (my <= 1e-6) return 1;
  const s = altura / my;
  for (const n of esq.nos) { n.p = mul(n.p, s); n.r *= s; if (n.ry) n.ry *= s; }
  return s;
}

export { Aleatorio };
