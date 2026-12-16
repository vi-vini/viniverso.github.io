// Viniverso · Fusão volumétrica: campo de distância com sinal (SDF) de cones arredondados unidos por mínimo suave,
// amostrado numa grade e convertido em malha por Marching Cubes. Usado para fundir as junções da base (tronco, colo,
// sapopemas, rizóforos) ou o objeto inteiro (corais, árvore brônquica, esculturas), sem as interseções de cilindros.
// Cada voxel guarda o tipo da primitiva mais próxima, de modo que a malha fundida continua separável em partes.
import { edgeTable, triTable } from './tabelas-mc.js';
import { ListaF, ListaI, clamp, smooth } from './base.js';

/** Distância a um cone arredondado entre a (raio ra) e b (raio rb) — Inigo Quilez. */
function sdConeArredondado(px, py, pz, P) {
  const bax = P[3] - P[0], bay = P[4] - P[1], baz = P[5] - P[2];
  const pax = px - P[0], pay = py - P[1], paz = pz - P[2];
  const l2 = bax * bax + bay * bay + baz * baz, r1 = P[6], r2 = P[7];
  if (l2 < 1e-12) return Math.hypot(pax, pay, paz) - Math.max(r1, r2);
  const rr = r1 - r2, a2 = l2 - rr * rr;
  if (a2 <= 1e-12) { // uma esfera contém a outra
    return r1 > r2 ? Math.hypot(pax, pay, paz) - r1 : Math.hypot(px - P[3], py - P[4], pz - P[5]) - r2;
  }
  const il2 = 1 / l2, y = pax * bax + pay * bay + paz * baz, z = y - l2;
  const qx = pax * l2 - bax * y, qy = pay * l2 - bay * y, qz = paz * l2 - baz * y;
  const x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

/** Lâmina vertical (sapopema): o segmento AB varrido na vertical (meia-altura hA→hB) e engrossado pelo raio r. */
function sdLamina(px, py, pz, P, H) {
  const abx = P[3] - P[0], abz = P[5] - P[2], l2 = abx * abx + abz * abz;
  const t = l2 > 1e-12 ? clamp(((px - P[0]) * abx + (pz - P[2]) * abz) / l2, 0, 1) : 0;
  const cx = P[0] + abx * t, cz = P[2] + abz * t, cy = P[1] + (P[4] - P[1]) * t, h = H[0] + (H[1] - H[0]) * t, r = P[6] + (P[7] - P[6]) * t;
  const dy = Math.max(Math.abs(py - cy) - h, 0);
  return Math.hypot(Math.hypot(px - cx, pz - cz), dy) - r;
}

// arestas do cubo no padrão de Paul Bourke: [dx, dy, dz, eixo] do canto de origem
const ARESTA = [[0, 0, 0, 0], [1, 0, 0, 1], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0], [1, 0, 1, 1], [0, 1, 1, 0], [0, 0, 1, 1], [0, 0, 0, 2], [1, 0, 0, 2], [1, 1, 0, 2], [0, 1, 0, 2]];
const CANTO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];

/**
 * @param prims  lista de {a:[x,y,z], b:[x,y,z], ra, rb, tipo, k?}
 * @param op     {voxel, maxVoxels, suavizacao (fração do raio usada no mínimo suave), regiao?:{mn,mx}, topo?:{y, faixa}, escalaUV}
 * @returns      {position, normal, uv, color, index, tipoVert, voxel, dims, ms}
 */
export function malhaSDF(prims, op) {
  const t0 = performance.now();
  if (!prims.length) return null;
  // Cada cadeia (um galho do início ao fim) é unida por mínimo comum — os cones arredondados consecutivos já se
  // encaixam sem degrau —; o mínimo suave entra só entre cadeias, criando a concordância nas junções. Unir tudo
  // com mínimo suave incharia cada emenda do mesmo galho (contas de rosário).
  const P = prims.map(p => ({ v: [p.a[0], p.a[1], p.a[2], p.b[0], p.b[1], p.b[2], p.ra, p.rb], h: p.h || null, tipo: p.tipo, cadeia: p.cadeia ?? 0 }));
  const porCadeia = new Map();
  for (const p of P) { let l = porCadeia.get(p.cadeia); if (!l) porCadeia.set(p.cadeia, l = []); l.push(p); }
  const extensao = p => Math.max(p.v[6], p.v[7]) + (p.h ? Math.max(p.h[0], p.h[1]) : 0);
  // caixa
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  let kMax = 0;
  for (const p of P) {
    const m = extensao(p) * (1 + (op.suavizacao ?? 0.5)) + (op.suavizacaoMin ?? 0);
    kMax = Math.max(kMax, Math.min(p.v[6], p.v[7]) * (op.suavizacao ?? 0.5));
    for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], p.v[c] - m, p.v[c + 3] - m); mx[c] = Math.max(mx[c], p.v[c] + m, p.v[c + 3] + m); }
  }
  if (op.regiao) for (let c = 0; c < 3; c++) { mn[c] = Math.max(mn[c], op.regiao.mn[c]); mx[c] = Math.min(mx[c], op.regiao.mx[c]); }
  const ext = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
  if (ext.some(e => !(e > 0))) return null;
  let h = op.voxel;
  const maxV = op.maxVoxels ?? 2.5e6;
  if ((ext[0] / h + 3) * (ext[1] / h + 3) * (ext[2] / h + 3) > maxV) h = Math.cbrt((ext[0] * ext[1] * ext[2]) / maxV) * 1.05;
  for (let c = 0; c < 3; c++) { mn[c] -= h * 1.5; mx[c] += h * 1.5; }
  // Um galho mais fino que o voxel pode passar entre as amostras da grade e virar contas soltas. Com
  // raioMinimoVoxel, nenhum cone fica abaixo dessa fração do voxel (√3/2 ≈ 0,87 garante amostra negativa no eixo).
  if (op.raioMinimoVoxel) { const rm = h * op.raioMinimoVoxel; for (const p of P) { if (p.v[6] < rm) p.v[6] = rm; if (p.v[7] < rm) p.v[7] = rm; } }
  const nx = Math.ceil((mx[0] - mn[0]) / h) + 1, ny = Math.ceil((mx[1] - mn[1]) / h) + 1, nz = Math.ceil((mx[2] - mn[2]) / h) + 1;
  const N = nx * ny * nz, sy = nx, sz = nx * ny;
  const LONGE = h * 6;
  const F = new Float32Array(N).fill(LONGE), D = new Float32Array(N).fill(LONGE), T = new Uint8Array(N);
  let avaliacoes = 0;
  const ix = (v, o) => clamp(Math.floor((v - mn[o]) / h), 0, [nx, ny, nz][o] - 1);
  for (const [, lista] of porCadeia) {
    // caixa da cadeia
    let a0 = [Infinity, Infinity, Infinity], a1 = [-Infinity, -Infinity, -Infinity], rJ = Infinity;
    for (const p of lista) {
      const m = extensao(p) + h * 2 + kMax;
      for (let c = 0; c < 3; c++) { a0[c] = Math.min(a0[c], p.v[c] - m, p.v[c + 3] - m); a1[c] = Math.max(a1[c], p.v[c] + m, p.v[c + 3] + m); }
      rJ = Math.min(rJ, Math.max(p.v[6], p.v[7]));
    }
    const i0 = ix(a0[0], 0), i1 = ix(a1[0], 0) + 1, j0 = ix(a0[1], 1), j1 = ix(a1[1], 1) + 1, k0 = ix(a0[2], 2), k1 = ix(a1[2], 2) + 1;
    const bx = Math.min(nx - 1, i1) - i0 + 1, by = Math.min(ny - 1, j1) - j0 + 1, bz = Math.min(nz - 1, k1) - k0 + 1;
    const C = new Float32Array(bx * by * bz).fill(LONGE);
    for (const p of lista) {
      const v = p.v, m = extensao(p) + h * 2;
      const pi0 = clamp(ix(Math.min(v[0], v[3]) - m, 0), i0, i0 + bx - 1), pi1 = clamp(ix(Math.max(v[0], v[3]) + m, 0), i0, i0 + bx - 1);
      const pj0 = clamp(ix(Math.min(v[1], v[4]) - m, 1), j0, j0 + by - 1), pj1 = clamp(ix(Math.max(v[1], v[4]) + m, 1), j0, j0 + by - 1);
      const pk0 = clamp(ix(Math.min(v[2], v[5]) - m, 2), k0, k0 + bz - 1), pk1 = clamp(ix(Math.max(v[2], v[5]) + m, 2), k0, k0 + bz - 1);
      for (let k = pk0; k <= pk1; k++) {
        const z = mn[2] + k * h;
        for (let j = pj0; j <= pj1; j++) {
          const y = mn[1] + j * h;
          let ic = (pi0 - i0) + (j - j0) * bx + (k - k0) * bx * by, ig = pi0 + j * sy + k * sz;
          for (let i = pi0; i <= pi1; i++, ic++, ig++) {
            const x = mn[0] + i * h;
            const d = p.h ? sdLamina(x, y, z, v, p.h) : sdConeArredondado(x, y, z, v);
            avaliacoes++;
            if (d < C[ic]) C[ic] = d;
            if (d < D[ig]) { D[ig] = d; T[ig] = p.tipo; }
          }
        }
      }
    }
    // funde a cadeia no campo com mínimo suave; raio de concordância proporcional ao raio na junção
    const kk = (op.suavizacao ?? 0.5) * rJ + (op.suavizacaoMin ?? 0), ik = kk > 0 ? 1 / kk : 0;
    for (let k = 0; k < bz; k++) for (let j = 0; j < by; j++) {
      let ic = j * bx + k * bx * by, ig = i0 + (j + j0) * sy + (k + k0) * sz;
      for (let i = 0; i < bx; i++, ic++, ig++) {
        const d = C[ic]; if (d >= LONGE) continue;
        const a = F[ig];
        if (kk > 0) { const hh = Math.max(kk - Math.abs(a - d), 0) * ik; F[ig] = Math.min(a, d) - hh * hh * kk * 0.25; } else F[ig] = Math.min(a, d);
      }
    }
  }
  // pinça no topo da região: a superfície recua para dentro dos tubos que continuam acima, fechando o corte escondido
  if (op.topo) {
    const { y: yt, faixa } = op.topo;
    for (let j = 0; j < ny; j++) {
      const y = mn[1] + j * h, s = smooth(yt - faixa, yt, y);
      if (s <= 0) continue;
      const add = s * (h * 3 + faixa * 0.6);
      for (let k = 0; k < nz; k++) { let idx = j * sy + k * sz; for (let i = 0; i < nx; i++, idx++) F[idx] += add; }
    }
  }
  // bordas da grade sempre fora (malha fechada)
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (i === 0 || j === 0 || k === 0 || i === nx - 1 || j === ny - 1 || k === nz - 1) { const idx = i + j * sy + k * sz; if (F[idx] < h) F[idx] = h; }
  }
  const tCampo = performance.now();

  // ---------- Marching Cubes ----------
  const pos = new ListaF(1 << 16), nor = new ListaF(1 << 16), idx = new ListaI(1 << 17), tipos = [];
  const mapa = new Map();
  const grad = (i, j, k, out) => {
    const c = i + j * sy + k * sz;
    const xm = i > 0 ? F[c - 1] : F[c], xp = i < nx - 1 ? F[c + 1] : F[c];
    const ym = j > 0 ? F[c - sy] : F[c], yp = j < ny - 1 ? F[c + sy] : F[c];
    const zm = k > 0 ? F[c - sz] : F[c], zp = k < nz - 1 ? F[c + sz] : F[c];
    out[0] = xp - xm; out[1] = yp - ym; out[2] = zp - zm;
  };
  const g0 = [0, 0, 0], g1 = [0, 0, 0];
  const vertice = (i, j, k, e) => {
    const A = ARESTA[e], ci = i + A[0], cj = j + A[1], ck = k + A[2], eixo = A[3];
    const chave = (ci + cj * sy + ck * sz) * 3 + eixo;
    let v = mapa.get(chave);
    if (v !== undefined) return v;
    const bi = ci + (eixo === 0), bj = cj + (eixo === 1), bk = ck + (eixo === 2);
    const fa = F[ci + cj * sy + ck * sz], fb = F[bi + bj * sy + bk * sz];
    const t = Math.abs(fb - fa) > 1e-12 ? clamp(fa / (fa - fb), 0, 1) : 0.5;
    const x = mn[0] + (ci + (bi - ci) * t) * h, y = mn[1] + (cj + (bj - cj) * t) * h, z = mn[2] + (ck + (bk - ck) * t) * h;
    grad(ci, cj, ck, g0); grad(bi, bj, bk, g1);
    let gx = g0[0] + (g1[0] - g0[0]) * t, gy = g0[1] + (g1[1] - g0[1]) * t, gz = g0[2] + (g1[2] - g0[2]) * t;
    const gl = Math.hypot(gx, gy, gz) || 1;
    v = pos.n / 3;
    pos.push3(x, y, z); nor.push3(gx / gl, gy / gl, gz / gl);
    tipos.push(t < 0.5 ? T[ci + cj * sy + ck * sz] : T[bi + bj * sy + bk * sz]);
    mapa.set(chave, v);
    return v;
  };
  const vs = new Int32Array(12);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) {
    let c = j * sy + k * sz;
    for (let i = 0; i < nx - 1; i++, c++) {
      const f0 = F[c], f1 = F[c + 1], f3 = F[c + sy], f2 = F[c + 1 + sy], f4 = F[c + sz], f5 = F[c + 1 + sz], f7 = F[c + sy + sz], f6 = F[c + 1 + sy + sz];
      let ci = 0;
      if (f0 > 0) ci |= 1; if (f1 > 0) ci |= 2; if (f2 > 0) ci |= 4; if (f3 > 0) ci |= 8;
      if (f4 > 0) ci |= 16; if (f5 > 0) ci |= 32; if (f6 > 0) ci |= 64; if (f7 > 0) ci |= 128;
      if (ci === 0 || ci === 255) continue;
      const bits = edgeTable[ci];
      if (!bits) continue;
      for (let e = 0; e < 12; e++) if (bits & (1 << e)) vs[e] = vertice(i, j, k, e);
      const o = ci << 4;
      for (let q = 0; q < 16 && triTable[o + q] !== -1; q += 3) idx.push3(vs[triTable[o + q]], vs[triTable[o + q + 1]], vs[triTable[o + q + 2]]);
    }
  }
  const position = pos.final(), normal = nor.final();
  let index = idx.final();
  // orientação: o enrolamento das tabelas deve concordar com o gradiente (normal para fora); senão inverte tudo
  let conc = 0;
  for (let t = 0; t < Math.min(index.length, 3000); t += 3) {
    const a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3;
    const ux = position[b] - position[a], uy = position[b + 1] - position[a + 1], uz = position[b + 2] - position[a + 2];
    const vx = position[c] - position[a], vy = position[c + 1] - position[a + 1], vz = position[c + 2] - position[a + 2];
    const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
    conc += Math.sign(fx * normal[a] + fy * normal[a + 1] + fz * normal[a + 2]);
  }
  if (conc < 0) for (let t = 0; t < index.length; t += 3) { const s = index[t + 1]; index[t + 1] = index[t + 2]; index[t + 2] = s; }
  // UV cilíndrico (o laboratório pode usar material triplanar, que dispensa UV) e oclusão ambiente pelo próprio campo
  const nv = position.length / 3, uv = new Float32Array(nv * 2), color = new Float32Array(nv * 3), esc = op.escalaUV ?? 1;
  const amostra = (x, y, z) => {
    const fi = clamp((x - mn[0]) / h, 0, nx - 1.001), fj = clamp((y - mn[1]) / h, 0, ny - 1.001), fk = clamp((z - mn[2]) / h, 0, nz - 1.001);
    const i = fi | 0, j = fj | 0, k = fk | 0, u = fi - i, v = fj - j, w = fk - k, c = i + j * sy + k * sz;
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(F[c], F[c + 1], u), l(F[c + sy], F[c + 1 + sy], u), v), l(l(F[c + sz], F[c + 1 + sz], u), l(F[c + sy + sz], F[c + 1 + sy + sz], u), v), w);
  };
  for (let v = 0; v < nv; v++) {
    const x = position[v * 3], y = position[v * 3 + 1], z = position[v * 3 + 2];
    uv[v * 2] = (Math.atan2(z, x) / (2 * Math.PI) + 0.5) * 4 * esc; uv[v * 2 + 1] = y * esc;
    const dd = h * 3.5, f = amostra(x + normal[v * 3] * dd, y + normal[v * 3 + 1] * dd, z + normal[v * 3 + 2] * dd);
    const ao = clamp(0.35 + 0.65 * f / dd, 0.4, 1) * (0.62 + 0.38 * smooth(-0.2, 0.6, y));
    color[v * 3] = color[v * 3 + 1] = color[v * 3 + 2] = ao;
  }
  return { position, normal, uv, color, index, tipoVert: Uint8Array.from(tipos), voxel: h, dims: [nx, ny, nz], avaliacoes, ms: { campo: tCampo - t0, mc: performance.now() - tCampo } };
}
