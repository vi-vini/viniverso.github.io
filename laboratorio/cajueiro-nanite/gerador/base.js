// Cópia de laboratorio/vegetacao/gerador/base.js, para a página do cajueiro funcionar sozinha (artefato).
// Viniverso · Motor de vegetação procedural — utilitários sem dependências (rodam em Web Worker).
// Vetores são arrays [x, y, z]; quatérnios, [x, y, z, w]. Tudo determinístico a partir da seed.

/** Gerador mulberry32: mesma seed, mesma sequência, em qualquer navegador. */
export function mulberry32(seed) {
  let a = seed >>> 0 || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mistura inteiros num hash de 32 bits (para derivar seeds por etapa sem gastar a sequência principal). */
export function hash(...v) {
  let h = 0x811c9dc5;
  for (const x of v) {
    h = Math.imul(h ^ (x | 0), 0x01000193);
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d);
    h ^= h >>> 12;
  }
  return h >>> 0;
}

export class Aleatorio {
  constructor(seed) { this.f = mulberry32(seed); }
  next() { return this.f(); }
  range(a, b) { return a + (b - a) * this.f(); }
  sinal() { return this.f() * 2 - 1; }
  int(a, b) { return a + Math.floor(this.f() * (b - a + 1)); }
  chance(p) { return this.f() < p; }
  gauss() { let u = 0, v = 0; while (u === 0) u = this.f(); while (v === 0) v = this.f(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  /** Direção uniforme na esfera. */
  esfera() { const z = this.sinal(), a = this.f() * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; }
}

/** Ruído de gradiente 3D (Perlin aprimorado) com permutação derivada da seed. Saída aproximadamente em [-1, 1]. */
export function criarRuido(seed) {
  const r = mulberry32(seed), p = new Uint8Array(512), perm = new Uint8Array(256);
  for (let i = 0; i < 256; i++) perm[i] = i;
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h, x, y, z) => { const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
  const lerp = (a, b, t) => a + t * (b - a);
  return function ruido(x, y, z) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    return lerp(lerp(lerp(grad(p[AA] & 15, x, y, z), grad(p[BA] & 15, x - 1, y, z), u),
      lerp(grad(p[AB] & 15, x, y - 1, z), grad(p[BB] & 15, x - 1, y - 1, z), u), v),
      lerp(lerp(grad(p[AA + 1] & 15, x, y, z - 1), grad(p[BA + 1] & 15, x - 1, y, z - 1), u),
        lerp(grad(p[AB + 1] & 15, x, y - 1, z - 1), grad(p[BB + 1] & 15, x - 1, y - 1, z - 1), u), v), w);
  };
}

// ---------- vetores ----------
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const madd = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export function norm(a) { const l = Math.hypot(a[0], a[1], a[2]); return l > 1e-12 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 1, 0]; }
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const DEG = Math.PI / 180;

/** Um vetor perpendicular estável a `v`. */
export function perpendicular(v) {
  const a = Math.abs(v[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1];
  return norm(cross(v, a));
}

/** Gira `v` em torno do eixo unitário `k` pelo ângulo `a` (Rodrigues). */
export function girar(v, k, a) {
  const c = Math.cos(a), s = Math.sin(a), kv = cross(k, v), kd = dot(k, v) * (1 - c);
  return [v[0] * c + kv[0] * s + k[0] * kd, v[1] * c + kv[1] * s + k[1] * kd, v[2] * c + kv[2] * s + k[2] * kd];
}

/** Inclina a direção `d` em direção a `alvo` pela fração `t` (0..1), mantendo-a unitária. */
export function inclinar(d, alvo, t) { return norm([d[0] + (alvo[0] - d[0]) * t, d[1] + (alvo[1] - d[1]) * t, d[2] + (alvo[2] - d[2]) * t]); }

// ---------- arrays crescentes para montar malhas sem realocação a cada vértice ----------
export class ListaF {
  constructor(n = 1024) { this.a = new Float32Array(n); this.n = 0; }
  reservar(k) { if (this.n + k > this.a.length) { let m = this.a.length * 2; while (m < this.n + k) m *= 2; const b = new Float32Array(m); b.set(this.a.subarray(0, this.n)); this.a = b; } }
  push2(x, y) { this.reservar(2); this.a[this.n++] = x; this.a[this.n++] = y; }
  push3(x, y, z) { this.reservar(3); this.a[this.n++] = x; this.a[this.n++] = y; this.a[this.n++] = z; }
  final() { return this.a.slice(0, this.n); }
}
export class ListaI {
  constructor(n = 2048) { this.a = new Uint32Array(n); this.n = 0; }
  reservar(k) { if (this.n + k > this.a.length) { let m = this.a.length * 2; while (m < this.n + k) m *= 2; const b = new Uint32Array(m); b.set(this.a.subarray(0, this.n)); this.a = b; } }
  push3(a, b, c) { this.reservar(3); this.a[this.n++] = a; this.a[this.n++] = b; this.a[this.n++] = c; }
  final() { return this.a.slice(0, this.n); }
}

/** Grade de hash espacial para busca de vizinhos (nós do esqueleto, pontos de atração). */
export class Grade {
  constructor(cel) { this.c = cel; this.m = new Map(); }
  k(x, y, z) { return ((Math.floor(x / this.c) + 512) * 1048576) + ((Math.floor(y / this.c) + 512) * 1024) + (Math.floor(z / this.c) + 512); }
  inserir(p, i) { const k = this.k(p[0], p[1], p[2]); let l = this.m.get(k); if (!l) this.m.set(k, l = []); l.push(i); }
  /** Chama f(i) para cada item nas células que cobrem a esfera (p, r). */
  vizinhos(p, r, f) {
    const c = this.c, x0 = Math.floor((p[0] - r) / c), x1 = Math.floor((p[0] + r) / c), y0 = Math.floor((p[1] - r) / c), y1 = Math.floor((p[1] + r) / c), z0 = Math.floor((p[2] - r) / c), z1 = Math.floor((p[2] + r) / c);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
      const l = this.m.get((x + 512) * 1048576 + (y + 512) * 1024 + (z + 512));
      if (l) for (let i = 0; i < l.length; i++) f(l[i]);
    }
  }
}
