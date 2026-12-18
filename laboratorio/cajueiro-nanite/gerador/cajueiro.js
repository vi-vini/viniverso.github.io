// Viniverso · Cajueiro procedural para o pipeline de meshlets.
// Grafo de nós no espírito das ferramentas de árvore do SideFX Labs (controle → tronco → ramificações →
// posicionador → folhas). Saída: madeira numa malha só + rosetas de folhas de GEOMETRIA (sem alpha), em poucas
// variações instanciadas por matrizes (como as "assemblies" do Nanite Foliage). Sem three.js: roda em Web Worker.
// Mesma seed, mesma árvore. Unidades em metros, Y para cima.
import { Aleatorio, hash, add, sub, mul, madd, dot, cross, len, norm, clamp, smooth, DEG, perpendicular, girar, ListaF, ListaI } from '../../vegetacao/gerador/base.js';

/** Quadros de transporte paralelo (dupla reflexão), como no motor do laboratório. */
function quadrosPTF(P) {
  const n = P.length, T = [], N = [], B = [];
  for (let i = 0; i < n; i++) T.push(norm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])));
  N.push(perpendicular(T[0])); B.push(cross(T[0], N[0]));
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

// Perfil da folha medido na foto IMG_5939 (referencias/medidas/folha-5939.json): largura ÷ comprimento em 21
// estações da base (0) ao ápice (1). Obovada, largura máxima a 65% da base.
export const PERFIL_FOLHA = [0.05, 0.098, 0.142, 0.194, 0.223, 0.254, 0.285, 0.325, 0.361, 0.39, 0.427, 0.449, 0.465, 0.468, 0.451, 0.43, 0.42, 0.385, 0.344, 0.199, 0.01];

export const GRAFO_PADRAO = {
  controle: { seed: 1000, altura: 9, raioCopa: 6.5, centroCopa: 0.42, baseCopa: 0.5, pirangi: 0 },
  tronco: { fuste: 1.1, inclinacao: 7, mestres: [4, 5], elevacao: [16, 34], tortuosidade: 0.5 },
  ramificacao: [ // ordem 1 = galhos-mestres; cada nível nasce do anterior
    { ordem: 1, passo: 0.24, tortuosidade: 0.55, zigue: 0.35, peso: 0.55, foto: 0.0 },
    { ordem: 2, passo: 0.18, porMetro: 2.3, angulo: [35, 68], comprimento: [0.45, 0.75], tortuosidade: 0.6, zigue: 0.5, peso: 0.25, foto: 0.15 },
    { ordem: 3, passo: 0.12, porMetro: 4.0, angulo: [30, 60], comprimento: [0.35, 0.65], tortuosidade: 0.6, zigue: 0.7, peso: 0.1, foto: 0.35 },
    { ordem: 4, passo: 0.08, porMetro: 5.5, angulo: [25, 48], comprimento: [0.35, 0.7], tortuosidade: 0.5, zigue: 0.8, peso: 0.05, foto: 0.5 },
  ],
  posicionador: { rosetasNasPontas: true, rosetasPorMetroOrdem4: 9, foraDaCasca: 0.4 },
  folhas: { porRoseta: [8, 10], comprimento: 0.14, comprimentoVaria: 0.18, peciolo: 0.013, dobra: 0.16, queda: 0.12, variacoes: 8, resolucao: 1, ramo: 0.26 },
  madeira: { raioPonta: 0.006, expoente: 2.4, alargamentoBase: 0.35 },
};

/** Junta o grafo padrão com ajustes rasos por nó (`{controle:{seed:7}}`). */
export function grafoCom(ajustes = {}) {
  const g = JSON.parse(JSON.stringify(GRAFO_PADRAO));
  for (const [k, v] of Object.entries(ajustes || {})) {
    if (Array.isArray(v)) g[k] = v; else if (v && typeof v === 'object') Object.assign(g[k], v); else g[k] = v;
  }
  return g;
}

// ---------------------------------------------------------------------------------------------------------------
// 1. Esqueleto
// ---------------------------------------------------------------------------------------------------------------
const UP = [0, 1, 0];

/** Envelope da copa: cúpula larga, mais achatada embaixo. Devolve <1 dentro. */
function envelope(c, p) {
  const H = c.altura, yc = H * c.centroCopa, R = c.raioCopa;
  const ry = p[1] >= yc ? H - yc : yc - H * c.baseCopa * 0.25;
  const r = Math.hypot(p[0], p[2]) / R, y = (p[1] - yc) / ry;
  return r * r + y * y;
}

/** Distância ao longo de `d` até sair do envelope (busca linear grossa + refino). */
function alcance(c, p, d, max) {
  let a = 0, b = max;
  if (envelope(c, madd(p, d, max)) < 1) return max;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (envelope(c, madd(p, d, m)) < 1) a = m; else b = m; }
  return a;
}

export function gerarEsqueleto(g) {
  const c = g.controle, rnd = new Aleatorio(hash(c.seed, 1));
  const nos = []; // {p, pai, ordem, r, ramo}
  const ramos = []; // {nos:[indices], ordem}
  const pontas = []; // {i, d}
  const add_ = (p, pai, ordem) => { nos.push({ p, pai, ordem, r: 0, f: 0 }); return nos.length - 1; };

  // tronco: fuste curto e levemente inclinado
  const inc = c => c;
  const azT = rnd.range(0, Math.PI * 2), incT = g.tronco.inclinacao * DEG;
  let dT = norm([Math.sin(incT) * Math.cos(azT), Math.cos(incT), Math.sin(incT) * Math.sin(azT)]);
  const raiz = add_([0, 0, 0], -1, 0);
  const tronco = { nos: [raiz], ordem: 0 }; ramos.push(tronco);
  let p = [0, 0, 0], ult = raiz;
  const passosT = Math.max(3, Math.round(g.tronco.fuste / 0.18));
  for (let s = 0; s < passosT; s++) {
    dT = norm(madd(dT, rnd.esfera(), 0.08 * g.tronco.tortuosidade));
    p = madd(p, dT, g.tronco.fuste / passosT); ult = add_(p, ult, 0); tronco.nos.push(ult);
  }
  const forquilha = ult;

  // crescimento de um galho
  const L1 = g.ramificacao;
  function crescer(origem, d, comprimento, ordem, azimute0) {
    const cfg = L1[ordem - 1], passo = cfg.passo, n = Math.max(2, Math.round(comprimento / passo));
    const ramo = { nos: [origem], ordem }; ramos.push(ramo);
    let q = nos[origem].p.slice(), ult = origem, w = [0, 0, 0];
    let filhos = [], az = azimute0 ?? rnd.range(0, Math.PI * 2), acc = 0, prox = ordem < L1.length ? rnd.range(0.2, 1) / L1[ordem].porMetro : 0;
    for (let s = 1; s <= n; s++) {
      const t = s / n;
      // tortuosidade: velocidade angular que passeia (dá curvas em S e laços); zigue: quebra simpodial
      w = add(mul(w, 0.72), mul(rnd.esfera(), cfg.tortuosidade * 0.16));
      const wl = len(w); if (wl > 1e-6) d = norm(girar(d, mul(w, 1 / wl), wl));
      if (rnd.chance(cfg.zigue * passo / 0.9)) d = norm(girar(d, norm(cross(d, rnd.esfera())), rnd.range(18, 38) * DEG));
      // peso (pende mais na ponta) e fototropismo
      d = norm(madd(d, [0, -1, 0], cfg.peso * passo * (0.3 + t)));
      if (cfg.foto) d = norm(madd(d, UP, cfg.foto * passo));
      // não deixa encostar no chão (cajueiro comum); o grau "pirangi" deixaria
      if (q[1] < 0.6 + c.pirangi * -0.6 && d[1] < 0.1) d = norm([d[0], 0.1 + (0.6 - q[1]) * 0.4, d[2]]);
      // casca da copa: perto da borda o galho é desviado para correr rente à casca; bem fora, para
      const eq = envelope(c, q);
      if (eq > 0.92) {
        const dentro = norm([-q[0], c.altura * c.centroCopa - q[1], -q[2]]);
        d = norm(madd(d, dentro, 0.45 * (eq - 0.92) / 0.2 + 0.1));
      }
      q = madd(q, d, passo);
      if (envelope(c, q) > 1.12 && ordem > 1) break;
      ult = add_(q, ult, ordem); ramo.nos.push(ult);
      // filhos ao longo do galho
      if (ordem < L1.length) {
        const fc = L1[ordem];
        acc += passo;
        if (t > 0.12 && acc >= prox) { filhos.push({ no: ult, d: d.slice(), resto: (1 - t) * comprimento, t }); prox = acc + rnd.range(0.6, 1.4) / fc.porMetro; }
      }
    }
    pontas.push({ i: ult, d, ordem });
    for (const f of filhos) {
      const fc = L1[ordem];
      az += 137.5 * DEG;
      const eixo = norm(girar(perpendicular(f.d), f.d, az));
      let dd = norm(girar(f.d, eixo, rnd.range(fc.angulo[0], fc.angulo[1]) * DEG));
      dd = norm(madd(dd, UP, 0.25)); // sobem um pouco
      const max = Math.max(0.25, f.resto * rnd.range(fc.comprimento[0], fc.comprimento[1]) + 0.4 * (L1.length - ordem));
      const L = Math.max(0.18, max * 0.55, Math.min(max, alcance(c, nos[f.no].p, dd, max * 1.3) * 0.98));
      crescer(f.no, dd, L, ordem + 1);
    }
  }

  // galhos-mestres saem da forquilha baixa, quase horizontais
  const nM = rnd.int(g.tronco.mestres[0], g.tronco.mestres[1]);
  const az0 = rnd.range(0, Math.PI * 2);
  for (let k = 0; k < nM; k++) {
    const az = az0 + (k / nM) * Math.PI * 2 + rnd.sinal() * 0.35;
    const el = rnd.range(g.tronco.elevacao[0], g.tronco.elevacao[1]) * DEG;
    const d = norm([Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)]);
    const L = alcance(c, nos[forquilha].p, d, c.raioCopa * 1.6) * rnd.range(0.82, 0.96) + c.altura * 0.12;
    crescer(forquilha, d, L, 1, az);
  }
  // um líder curto que sobe do meio (cajueiro comum costuma ter)
  crescer(forquilha, norm([rnd.sinal() * 0.2, 1, rnd.sinal() * 0.2]), (c.altura - nos[forquilha].p[1]) * 0.7, 2);

  // raios pelo modelo de tubos (Leonardo): r^e = soma dos filhos
  const m = g.madeira, e = m.expoente;
  for (const n of nos) n.r = 0;
  const filhosDe = nos.map(() => []);
  nos.forEach((n, i) => { if (n.pai >= 0) filhosDe[n.pai].push(i); });
  for (let i = nos.length - 1; i >= 0; i--) {
    const f = filhosDe[i];
    if (!f.length) nos[i].r = m.raioPonta;
    else { let s = 0; for (const j of f) s += nos[j].r ** e; nos[i].r = s ** (1 / e); }
  }
  // colo do tronco alargado
  for (const i of tronco.nos) { const y = nos[i].p[1]; nos[i].r *= 1 + m.alargamentoBase * Math.exp(-y / 0.35); }
  return { nos, ramos, pontas, forquilha };
}

// ---------------------------------------------------------------------------------------------------------------
// 2. Madeira: um tubo por ramo, com quadros de transporte paralelo
// ---------------------------------------------------------------------------------------------------------------
const corHex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255].map(v => v ** 2.2);
const CASCA_VELHA = corHex('#7a7472'), CASCA_ESCURA = corHex('#55504d'), CASCA_JOVEM = corHex('#7a5a45');

function malhaMadeira(esq, g, rnd) {
  const pos = new ListaF(1 << 18), nor = new ListaF(1 << 18), cor = new ListaF(1 << 18), idx = new ListaI(1 << 19);
  let nv = 0;
  for (const ramo of esq.ramos) {
    const ids = ramo.nos; if (ids.length < 2) continue;
    const P = ids.map(i => esq.nos[i].p), R = ids.map(i => esq.nos[i].r);
    // o primeiro ponto é o nó do pai: entra um pouco recuado para a junção ficar dentro do pai
    if (ramo.ordem > 0) R[0] = R[1] * 1.05;
    const r0 = Math.max(...R);
    const seg = clamp(Math.round(5 + r0 * 70), 5, 18);
    const { T, N, B } = quadrosPTF(P);
    const base = nv;
    const tint = rnd.range(0.85, 1.1);
    for (let i = 0; i < P.length; i++) {
      const jov = smooth(0.03, 0.006, R[i]);
      for (let k = 0; k < seg; k++) {
        const a = (k / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const n = [N[i][0] * ca + B[i][0] * sa, N[i][1] * ca + B[i][1] * sa, N[i][2] * ca + B[i][2] * sa];
        // nós salientes: leve ondulação do raio ao longo do galho
        const rr = R[i] * (1 + 0.06 * Math.sin(i * 1.7 + ramo.ordem) * (R[i] > 0.02 ? 1 : 0));
        pos.push3(P[i][0] + n[0] * rr, P[i][1] + n[1] * rr, P[i][2] + n[2] * rr); nor.push3(n[0], n[1], n[2]);
        const sombra = 0.75 + 0.25 * (n[1] * 0.5 + 0.5);
        const c0 = [0, 1, 2].map(j => (CASCA_VELHA[j] * (1 - jov) + CASCA_JOVEM[j] * jov) * tint * sombra);
        const esc = (k % 3 === 0 && R[i] > 0.04) ? 0.85 : 1;
        cor.push3(c0[0] * esc, c0[1] * esc, c0[2] * esc);
      }
    }
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < seg; k++) {
      const a = base + i * seg + k, b = base + i * seg + (k + 1) % seg, c = a + seg, d = b + seg;
      idx.push3(a, c, b); idx.push3(b, c, d);
    }
    nv += P.length * seg;
    // tampa na ponta (fica dentro da roseta nas pontas finas)
    const t = P.length - 1, centro = nv;
    pos.push3(...madd(P[t], T[t], R[t] * 0.5)); nor.push3(...T[t]); cor.push3(...CASCA_JOVEM); nv++;
    for (let k = 0; k < seg; k++) idx.push3(base + t * seg + k, centro, base + t * seg + (k + 1) % seg);
  }
  return { position: pos.final(), normal: nor.final(), color: cor.final(), index: idx.final() };
}

// ---------------------------------------------------------------------------------------------------------------
// 3. Folha de geometria e rosetas
// ---------------------------------------------------------------------------------------------------------------
const FOLHA_ADULTA = corHex('#4f7a2c'), FOLHA_CLARA = corHex('#8fa83c'), FOLHA_NOVA = corHex('#8a4a30'), FOLHA_VELHA = corHex('#a89a3a'), VERSO = corHex('#7d9a55');

/** Lâmina obovada com nervura em V e queda; duas faces (o pipeline só aceita material de um lado). */
function folha(m, origem, eixo, lado, normal, comp, cor, g, rnd) {
  const nl = g.folhas.resolucao >= 1 ? 7 : 4;   // estações ao longo
  const larg = (u) => { const x = u * 20, i = Math.min(19, Math.floor(x)); return PERFIL_FOLHA[i] + (PERFIL_FOLHA[i + 1] - PERFIL_FOLHA[i]) * (x - i); };
  const dobra = g.folhas.dobra * rnd.range(0.6, 1.3), queda = g.folhas.queda * rnd.range(0.5, 1.5);
  const frente = [], verso = [];
  const base0 = m.nv;
  for (let s = 0; s <= nl; s++) {
    const u = s / nl, w = larg(Math.min(0.999, u)) * comp * 0.5;
    const c = madd(madd(origem, eixo, u * comp), normal, -queda * comp * u * u);  // a ponta cai
    for (const v of [-1, 0, 1]) {
      const p = madd(madd(c, lado, v * w), normal, Math.abs(v) * w * dobra);
      frente.push(p);
    }
  }
  // normais aproximadas: da dobra
  const nf = (v) => norm(madd(normal, lado, -v * dobra * 1.2));
  const esp = 0.0006;
  for (let s = 0; s <= nl; s++) for (let j = 0; j < 3; j++) {
    const v = j - 1, p = frente[s * 3 + j], n = nf(v);
    m.pos.push3(p[0], p[1], p[2]); m.nor.push3(n[0], n[1], n[2]); m.cor.push3(...cor);
  }
  for (let s = 0; s <= nl; s++) for (let j = 0; j < 3; j++) {
    const v = j - 1, p = madd(frente[s * 3 + j], normal, -esp), n = mul(nf(v), -1);
    m.pos.push3(p[0], p[1], p[2]); m.nor.push3(n[0], n[1], n[2]); m.cor.push3(...VERSO.map((x, k) => x * 0.6 + cor[k] * 0.4));
  }
  const nvF = (nl + 1) * 3;
  for (let s = 0; s < nl; s++) for (let j = 0; j < 2; j++) {
    const a = base0 + s * 3 + j, b = a + 1, c = a + 3, d = b + 3;
    m.idx.push3(a, b, c); m.idx.push3(b, d, c);                                // frente
    m.idx.push3(a + nvF, c + nvF, b + nvF); m.idx.push3(b + nvF, c + nvF, d + nvF); // verso
  }
  m.nv += nvF * 2;
}

function roseta(g, seed) {
  const rnd = new Aleatorio(hash(seed, 77));
  const m = { pos: new ListaF(1 << 12), nor: new ListaF(1 << 12), cor: new ListaF(1 << 12), idx: new ListaI(1 << 13), nv: 0 };
  // raminho: tubo fino de 0 a L ao longo de +Y
  const L = g.folhas.ramo * rnd.range(0.8, 1.2), seg = 5, n = 5, r0 = 0.005, r1 = 0.0035;
  const curva = rnd.range(-0.15, 0.15);
  const eixoAt = (t) => [curva * t * t * L, t * L, 0];
  for (let i = 0; i <= n; i++) {
    const t = i / n, c = eixoAt(t), r = r0 + (r1 - r0) * t;
    for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, nn = [Math.cos(a), 0, Math.sin(a)]; m.pos.push3(c[0] + nn[0] * r, c[1], c[2] + nn[2] * r); m.nor.push3(...nn); m.cor.push3(...CASCA_JOVEM); }
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; m.idx.push3(a, a + seg, b); m.idx.push3(b, a + seg, b + seg); }
  m.nv = (n + 1) * seg;
  // folhas em espiral nos últimos 45% do raminho, entrenós cada vez mais curtos
  const nf = rnd.int(g.folhas.porRoseta[0], g.folhas.porRoseta[1]);
  let az = rnd.range(0, Math.PI * 2);
  const nova = rnd.chance(0.35), velha = rnd.chance(0.25);
  for (let k = 0; k < nf; k++) {
    const f = k / (nf - 1 || 1), t = 0.55 + 0.45 * (1 - (1 - f) ** 2);
    const c = eixoAt(t);
    az += 137.5 * DEG;
    const ab = (75 - 45 * f + rnd.range(-10, 10)) * DEG; // as de baixo abrem mais, as da ponta ficam em pé
    const radial = [Math.cos(az), 0, Math.sin(az)];
    const eixo = norm([radial[0] * Math.sin(ab), Math.cos(ab), radial[2] * Math.sin(ab)]);
    const lado = norm(cross(eixo, UP[1] > 0 && Math.abs(eixo[1]) > 0.98 ? [1, 0, 0] : UP));
    const normal = norm(cross(lado, eixo));
    const comp = g.folhas.comprimento * (1 + rnd.sinal() * g.folhas.comprimentoVaria) * (f > 0.85 ? 0.7 : 1);
    const ori = madd(c, eixo, g.folhas.peciolo);
    let cor = FOLHA_ADULTA.map((x, j) => x * rnd.range(0.85, 1.12) * 0.75 + FOLHA_CLARA[j] * 0.25 * f);
    if (nova && f > 0.85) cor = FOLHA_NOVA; else if (velha && k === 0) cor = FOLHA_VELHA;
    folha(m, ori, eixo, lado, normal, comp, cor, g, rnd);
  }
  return { position: m.pos.final(), normal: m.nor.final(), color: m.cor.final(), index: m.idx.final(), folhas: nf };
}

// ---------------------------------------------------------------------------------------------------------------
// 4. Posicionador: onde vão as rosetas (pontas + ao longo dos galhos finos perto da casca da copa)
// ---------------------------------------------------------------------------------------------------------------
function posicionar(esq, g, rnd) {
  const c = g.controle, nv = g.folhas.variacoes, mats = Array.from({ length: nv }, () => []);
  const colocar = (p, d) => {
    const v = rnd.int(0, nv - 1), y = norm(madd(d, UP, 0.6)), x = perpendicular(y), roll = rnd.range(0, Math.PI * 2);
    const xr = norm(girar(x, y, roll)), z = cross(xr, y), s = rnd.range(0.85, 1.15);
    mats[v].push(xr[0] * s, xr[1] * s, xr[2] * s, 0, y[0] * s, y[1] * s, y[2] * s, 0, z[0] * s, z[1] * s, z[2] * s, 0, p[0], p[1], p[2], 1);
  };
  for (const pt of esq.pontas) if (pt.ordem >= 3) colocar(esq.nos[pt.i].p, pt.d);
  // rosetas laterais nos galhos de ordem 3 e 4 que estão na casca externa da copa
  for (const ramo of esq.ramos) {
    if (ramo.ordem < 2) continue;
    for (let k = 2; k < ramo.nos.length - 1; k++) {
      const n = esq.nos[ramo.nos[k]], e = envelope(c, n.p);
      if (e < g.posicionador.foraDaCasca) continue;
      if (!rnd.chance(g.posicionador.rosetasPorMetroOrdem4 * g.ramificacao[ramo.ordem - 1].passo)) continue;
      const d = norm(sub(n.p, esq.nos[ramo.nos[k - 1]].p));
      colocar(n.p, norm(girar(d, perpendicular(d), rnd.range(30, 60) * DEG)));
    }
  }
  return mats.map(a => new Float32Array(a));
}

// ---------------------------------------------------------------------------------------------------------------
export function gerarCajueiro(ajustes = {}) {
  const t0 = performance.now();
  const g = grafoCom(ajustes);
  const esq = gerarEsqueleto(g);
  const t1 = performance.now();
  const rnd = new Aleatorio(hash(g.controle.seed, 3));
  const madeira = malhaMadeira(esq, g, rnd);
  const variacoes = Array.from({ length: g.folhas.variacoes }, (_, i) => roseta(g, hash(g.controle.seed, 100 + i)));
  const instancias = posicionar(esq, g, rnd);
  const t2 = performance.now();
  let folhas = 0, triFolhas = 0, rosetas = 0;
  variacoes.forEach((v, i) => { const n = instancias[i].length / 16; rosetas += n; folhas += n * v.folhas; triFolhas += n * v.index.length / 3; });
  return {
    formato: 'viniverso.cajueiro/1', grafo: g,
    madeira, variacoes, instancias,
    meta: {
      nos: esq.nos.length, ramos: esq.ramos.length, rosetas, folhas,
      triMadeira: madeira.index.length / 3, triFolhas, triRosetaUnicas: variacoes.reduce((s, v) => s + v.index.length / 3, 0),
      raioTronco: esq.nos[0].r, alturaForquilha: esq.nos[esq.forquilha].p[1],
      ms: { esqueleto: t1 - t0, malhas: t2 - t1, total: t2 - t0 },
    },
  };
}

export function transferiveis(a) {
  const l = [a.madeira.position.buffer, a.madeira.normal.buffer, a.madeira.color.buffer, a.madeira.index.buffer];
  for (const v of a.variacoes) l.push(v.position.buffer, v.normal.buffer, v.color.buffer, v.index.buffer);
  for (const m of a.instancias) l.push(m.buffer);
  return l;
}
