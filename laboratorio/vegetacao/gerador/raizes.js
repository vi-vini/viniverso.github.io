// Viniverso · Raízes e cipós. Cada sistema acrescenta cadeias de nós com raio próprio (fixo) ao esqueleto já crescido:
//  superficiais — laterais rasas que serpenteiam junto ao solo (Caatinga, controle)
//  sapopemas    — raízes tabulares de seção alta e fina (emergentes da Mata Atlântica, figueiras)
//  escora       — rizóforos que saem do tronco e dos galhos baixos em arco até a lama (Rhizophora mangle)
//  pendentes    — raízes aéreas que descem dos galhos até o chão (figueira-mata-pau)
//  pneumatoforos— raízes-cabo rasas com respiradouros verticais (Avicennia)
// e cipós: lianas que sobem o tronco em hélice e pendem em laçadas entre galhos.
import { TIPO } from './esqueleto.js';
import { add, sub, mul, madd, norm, len, dist, cross, girar, inclinar, perpendicular, clamp, DEG } from './base.js';

function raioTroncoEm(esq, y) {
  let best = null, bd = Infinity;
  for (const n of esq.nos) if (n.tipo === TIPO.TRONCO) { const d = Math.abs(n.p[1] - y); if (d < bd) { bd = d; best = n; } }
  return best;
}

/** Cresce uma cadeia a partir de `p0` na direção `d0`; `passo(i, p, d)` devolve a nova direção ou null para parar. */
function cadeia(esq, pai, p0, d0, n, comp, raio0, raio1, tipo, curvar, extra) {
  let p = p0, d = d0, no = pai;
  const nos = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    d = curvar(i, t, p, d);
    if (!d) break;
    p = madd(p, d, comp / n);
    const r = raio0 + (raio1 - raio0) * Math.pow(t, 0.8);
    no = esq.add(p, no, tipo, { r, fixo: true, ...(extra ? extra(t) : null) });
    nos.push(no);
  }
  return nos;
}

export function raizesSuperficiais(esq, op, rnd, ruido, R) {
  const base = esq.nos[0], R0 = op.raioTronco;
  const n = Math.round(R.quantidade), L = R.comprimento * op.altura * 0.35;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + rnd.sinal() * (1 - R.espalhamento) * 1.2;
    const y0 = R0 * rnd.range(0.4, 1.1);
    const tr = raioTroncoEm(esq, y0);
    const p0 = [tr.p[0], y0, tr.p[2]];
    const d0 = norm([Math.cos(a), -0.55, Math.sin(a)]);
    const r0 = R0 * rnd.range(0.32, 0.48);
    const seg = Math.max(6, Math.ceil(L / op.passo));
    const pai = esq.nos.indexOf(tr);
    const nos = cadeia(esq, pai, p0, d0, seg, L * rnd.range(0.7, 1.15), r0, op.raioPonta * 2, TIPO.RAIZ, (i, t, p, d) => {
      const alvoY = -R.profundidade * t * 0.6 - 0.02;       // mergulha devagar
      const dy = (alvoY - p[1]) * 1.6;
      const m = ruido(p[0] * 0.9 + k, p[2] * 0.9, k * 3.1) * 0.5;
      return norm(girar([d[0], dy, d[2]], [0, 1, 0], m * 0.35));
    });
    // sub-raízes
    if (R.subRaizes) for (let s = 0; s < R.subRaizes; s++) {
      const j = nos[Math.floor(rnd.range(0.3, 0.8) * nos.length)];
      if (j === undefined) continue;
      const nj = esq.nos[j], a2 = a + rnd.sinal() * 1.2;
      cadeia(esq, j, nj.p, norm([Math.cos(a2), -0.1, Math.sin(a2)]), 6, L * 0.35, nj.r * 0.6, op.raioPonta, TIPO.RAIZ, (i, t, p, d) => norm([d[0], (-0.05 - R.profundidade * 0.5 * t - p[1]) * 2, d[2]]));
    }
  }
}

/** Sapopemas: aletas tabulares. Nos tubos, a seção é uma elipse alta (ry) com o quadro alinhado à vertical; no modo
 *  fundido (SDF), cada aleta vira um leque de cápsulas entre o tronco e o chão, que a união suave transforma em lâmina. */
export function sapopemas(esq, op, rnd, ruido, R) {
  const R0 = op.raioTronco, n = Math.round(R.quantidade);
  const hb = clamp(R0 * 5 * (R.altura ?? 1), 0.3, op.altura * 0.25), Lb = R.comprimento * R0 * 9;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + rnd.sinal() * 0.35;
    const dir = [Math.cos(a), 0, Math.sin(a)];
    const tr = raioTroncoEm(esq, hb * 0.5), pai = esq.nos.indexOf(tr);
    const L = Lb * rnd.range(0.7, 1.2), h = hb * rnd.range(0.75, 1.15), espessura = R0 * rnd.range(0.14, 0.22);
    const seg = 10;
    let no = pai;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const alt = h * Math.pow(1 - t, 1.6) + 0.06;                 // altura da aleta cai até o chão
      const dx = R0 * 0.35 + t * L, ser = ruido(t * 2.3 + k, k * 1.7, 0.5) * L * 0.12; // serpenteia
      const p = [tr.p[0] + dir[0] * dx - dir[2] * ser, alt * 0.5 - 0.04, tr.p[2] + dir[2] * dx + dir[0] * ser];
      no = esq.add(p, no, TIPO.RAIZ, { r: espessura * (1 - 0.55 * t), ry: Math.max(alt * 0.5, espessura), fixo: true, aleta: true });
    }
  }
}

/** Rizóforos do mangue-vermelho: saem do tronco (0,3–2,4 m) e dos galhos baixos, arqueiam para fora e descem até a lama,
 *  bifurcando perto do chão. */
export function raizesEscora(esq, op, rnd, ruido, R) {
  const R0 = op.raioTronco, n = Math.round(R.quantidade);
  const hMax = Math.min(op.altura * 0.45, (R.altura ?? 1) * 2.4);
  const galhosBaixos = esq.nos.map((x, i) => i).filter(i => { const no = esq.nos[i]; return no.tipo === TIPO.GALHO && no.p[1] > hMax * 0.5 && no.p[1] < op.altura * 0.6 && no.r > R0 * 0.18; });
  for (let k = 0; k < n; k++) {
    const doGalho = galhosBaixos.length && rnd.chance(R.dosGalhos ?? 0.3);
    let pai, p0;
    if (doGalho) { pai = galhosBaixos[rnd.int(0, galhosBaixos.length - 1)]; p0 = esq.nos[pai].p; }
    else { const y = rnd.range(0.3, hMax), tr = raioTroncoEm(esq, y); pai = esq.nos.indexOf(tr); p0 = tr.p; }
    const a = doGalho ? Math.atan2(p0[2], p0[0]) + rnd.sinal() * 0.6 : (k / n) * Math.PI * 2 + rnd.sinal() * 0.4;
    const alcance = (R.comprimento ?? 1) * (0.9 + p0[1] * 0.75) * rnd.range(0.8, 1.25);
    const r0 = (doGalho ? R0 * 0.16 : R0 * rnd.range(0.2, 0.3)) * (R.espessura ?? 1);
    let d = norm([Math.cos(a), rnd.range(0.05, 0.35), Math.sin(a)]);
    const g = 0.06 + 0.08 / Math.max(0.4, alcance);
    let p = p0, no = pai, i = 0, bif = false;
    const passo = Math.max(0.08, op.passo * 0.5);
    while (p[1] > -0.25 && i < 120) {
      i++;
      // gravidade crescente: o arco se fecha até ficar quase vertical
      d = norm(add(d, [0, -g * (1 + i * 0.08), 0]));
      const m = ruido(p[0] * 1.3 + k * 2.1, p[1] * 1.3, p[2] * 1.3) * 0.08;
      d = norm(girar(d, [0, 1, 0], m));
      p = madd(p, d, passo);
      const r = r0 * (0.75 + 0.25 * Math.exp(-i * 0.05));
      no = esq.add(p, no, TIPO.AEREA, { r, fixo: true });
      if (!bif && p[1] < 0.55 && p[1] > 0.15 && rnd.chance(R.bifurcacao ?? 0.55)) {
        bif = true;
        const a2 = a + rnd.sinal() * 0.9, d2 = norm([Math.cos(a2) * 0.6, -0.7, Math.sin(a2) * 0.6]);
        cadeia(esq, no, p, d2, 6, p[1] + 0.25, r * 0.8, r * 0.6, TIPO.AEREA, (j, t, q, dd) => norm(add(dd, [0, -0.25, 0])));
      }
    }
  }
}

/** Raízes aéreas pendentes: descem quase na vertical de galhos firmes; algumas tocam o chão e engrossam. */
export function raizesPendentes(esq, op, rnd, ruido, R) {
  const n = Math.round(R.quantidade);
  const cand = esq.nos.map((x, i) => i).filter(i => { const no = esq.nos[i]; return no.tipo === TIPO.GALHO && no.r > op.raioTronco * 0.12 && no.p[1] > 1.5; });
  if (!cand.length) return;
  for (let k = 0; k < n; k++) {
    const pai = cand[rnd.int(0, cand.length - 1)], p0 = esq.nos[pai].p;
    const toca = rnd.chance(R.tocam ?? 0.5), alvo = toca ? -0.15 : p0[1] * rnd.range(0.25, 0.7);
    const comp = p0[1] - alvo, r0 = op.raioTronco * (toca ? rnd.range(0.06, 0.12) : rnd.range(0.025, 0.05)) * (R.espessura ?? 1);
    const seg = Math.max(4, Math.ceil(comp / (op.passo * 0.8)));
    const fase = rnd.next() * 10, amp = rnd.range(0.15, 0.45);
    cadeia(esq, pai, p0, norm([rnd.sinal() * 0.3, -1, rnd.sinal() * 0.3]), seg, comp * rnd.range(1, 1.08), r0, toca ? r0 * 1.2 : r0 * 0.35, TIPO.AEREA, (i, t, p, d) => {
      // descem quase a prumo mas balançam e se entortam, como cordas que engrossam ao tocar o chão
      const mx = ruido(p[1] * 0.45 + fase, k * 1.3, 0.7) * amp, mz = ruido(k * 2.1, p[1] * 0.45 - fase, 3.1) * amp;
      return norm([d[0] * 0.5 + mx, -1, d[2] * 0.5 + mz]);
    });
  }
}

/** Pneumatóforos (Avicennia): raízes-cabo radiais logo abaixo da superfície e respiradouros verticais finos. */
export function pneumatoforos(esq, op, rnd, ruido, R) {
  const n = Math.round(R.quantidade), R0 = op.raioTronco;
  const L = R.comprimento * op.altura * 0.6, dens = R.densidade ?? 5; // respiradouros por metro
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + rnd.sinal() * 0.4, tr = esq.nos[0];
    const seg = Math.max(8, Math.ceil(L / (op.passo * 0.8)));
    const cabo = cadeia(esq, 0, [tr.p[0], R0 * 0.3, tr.p[2]], norm([Math.cos(a), -0.4, Math.sin(a)]), seg, L * rnd.range(0.75, 1.2), R0 * 0.22, R0 * 0.08, TIPO.RAIZ, (i, t, p, d) => {
      const m = ruido(p[0] * 0.8 + k * 5, 0.3, p[2] * 0.8) * 0.45;
      return norm(girar([d[0], (-0.03 - p[1]) * 2.5, d[2]], [0, 1, 0], m * 0.3));
    });
    let acum = 0;
    for (let i = 1; i < cabo.length; i++) {
      const a0 = esq.nos[cabo[i - 1]].p, a1 = esq.nos[cabo[i]].p;
      acum += dist(a0, a1) * dens;
      while (acum >= 1) {
        acum -= 1;
        const off = rnd.range(-0.12, 0.12), lateral = [-Math.sin(a) * off, 0, Math.cos(a) * off];
        const p0 = add(a1, lateral), h = (R.alturaRespiradouro ?? 0.22) * rnd.range(0.55, 1.35), rr = (R.raioRespiradouro ?? 0.009) * rnd.range(0.8, 1.3);
        const d0 = norm([rnd.sinal() * 0.12, 1, rnd.sinal() * 0.12]);
        cadeia(esq, cabo[i], [p0[0], -0.02, p0[2]], d0, 3, h, rr, rr * 0.55, TIPO.RAIZ, (j, t, p, d) => d, () => ({ respiradouro: true }));
      }
    }
  }
}

export function gerarRaizes(esq, op, rnd, ruido) {
  const lista = Array.isArray(op.raizes) ? op.raizes : [op.raizes];
  const F = { superficiais: raizesSuperficiais, sapopemas, escora: raizesEscora, pendentes: raizesPendentes, pneumatoforos };
  for (const R0 of lista) {
    if (!R0 || !F[R0.tipo]) continue;
    // controles universais: quantidade, comprimento e espalhamento escalam todos os sistemas do preset
    const R = { ...R0, quantidade: Math.round((R0.quantidade || 0) * (op.raizesQuantidade ?? 1)), comprimento: (R0.comprimento ?? 1) * (op.raizesComprimento ?? 1), espalhamento: R0.espalhamento ?? 0.6 };
    if (!R.quantidade) continue;
    F[R0.tipo](esq, op, rnd, ruido, R);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Cipós
// ---------------------------------------------------------------------------------------------------------------
/** Sobe pelo tronco em hélice até a base da copa, segue um galho grosso para fora e cai numa laçada (catenária). */
export function cipos(esq, op, rnd, ruido) {
  const C = op.cipos, n = Math.round(C.quantidade || 0);
  if (!n) return;
  const tronco = esq.nos.map((x, i) => i).filter(i => esq.nos[i].tipo === TIPO.TRONCO).sort((a, b) => esq.nos[a].p[1] - esq.nos[b].p[1]);
  const galhos = esq.nos.map((x, i) => i).filter(i => esq.nos[i].tipo === TIPO.GALHO && esq.nos[i].r > op.raioTronco * 0.2 && esq.nos[i].ordem <= 1);
  const rc = C.espessura ?? 0.03;
  for (let k = 0; k < n; k++) {
    const fase = rnd.next() * Math.PI * 2, voltas = rnd.range(1.2, 3.5), topo = op.altura * op.alturaFuste * rnd.range(0.7, 1.05);
    let no = -1, ultimo = null;
    const passos = 40;
    for (let i = 0; i <= passos; i++) {
      const t = i / passos, y = t * topo;
      let tr = null, bd = Infinity;
      for (const j of tronco) { const d = Math.abs(esq.nos[j].p[1] - y); if (d < bd) { bd = d; tr = esq.nos[j]; } }
      if (!tr) break;
      const a = fase + t * voltas * Math.PI * 2, rr = tr.r + rc * 1.1;
      const p = [tr.p[0] + Math.cos(a) * rr, y + 0.02, tr.p[2] + Math.sin(a) * rr];
      no = esq.add(p, no, TIPO.CIPO, { r: rc * (1.25 - 0.4 * t), fixo: true });
      ultimo = p;
    }
    if (!galhos.length || !ultimo) continue;
    // segue até a ponta de um galho grosso e pende em laçada até outro ponto
    const g = esq.nos[galhos[rnd.int(0, galhos.length - 1)]];
    const meio = [g.p[0], g.p[1] + g.r + rc, g.p[2]];
    const seg1 = 10;
    for (let i = 1; i <= seg1; i++) {
      const t = i / seg1, p = add(mul(ultimo, 1 - t), mul(meio, t));
      p[1] += Math.sin(t * Math.PI) * 0.6;
      no = esq.add(p, no, TIPO.CIPO, { r: rc * 0.85, fixo: true });
    }
    const queda = rnd.range(1.2, 3.5) * (C.pendor ?? 1), longe = madd(meio, norm([meio[0] || 1, 0, meio[2] || 0.3]), rnd.range(1.5, 3));
    const seg2 = 16;
    for (let i = 1; i <= seg2; i++) {
      const t = i / seg2, p = add(mul(meio, 1 - t), mul(longe, t));
      p[1] -= queda * 4 * t * (1 - t) + (t > 0.85 ? (t - 0.85) * queda * 3 : 0); // catenária aproximada com ponta caída
      p[0] += ruido(p[0], p[1], k) * 0.1;
      no = esq.add(p, no, TIPO.CIPO, { r: rc * (0.8 - 0.35 * t), fixo: true });
    }
  }
}
