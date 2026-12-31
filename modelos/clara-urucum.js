// Pé de urucum (Bixa orellana) procedural ao lado da Clara Camarão, no visualizador da loja.
// Mesmo método do cajueiro e do manguezal: cadeia de nós, cada um com seu próprio sorteio
// (Forma, Tronco, Galhos, Folhagem, Frutos, Flores), galhos como tubos com colar na emenda,
// casca e nervuras da folha com mapa de relevo (normal map) gerado por código, sem arquivo extra.
//
// Referências (Embrapa, Características botânicas e de produção do urucum; Herbário UNIRIO):
// arbusto ou arvoreta de 2 a 6 m, tronco curto que se divide baixo e copa arredondada; folhas simples,
// alternas, ovado-cordadas com ponta longa, 8 a 20 cm, verde brilhante, pecíolo comprido e avermelhado;
// flores rosadas de 5 pétalas em cachos nas pontas; cápsulas ovais de duas valvas, 3 a 5 cm, cobertas de
// espinhos moles vermelhos; abertas, mostram 10 a 50 sementes vermelhas (bixina).
//
// Uso no visualizador: cfg.efeitos = "modelos/clara-urucum.js" → criar({THREE, scene, root, camera, renderer, leve})
// devolve {tick, dispose, ocultar, grupo}. O grupo fica na cena (fora do holder), então o enquadramento,
// os limites de zoom e a montagem das peças continuam calculados só pela escultura.
// Medidas do gerador em metros reais; ESC converte para o espaço do GLB (Clara = 0,269 no GLB ≈ 1,70 m).

export const P = {
  versao: 1,
  semente: 7,
  claraAltura: 1.70,          // altura real que a escultura representa (m)
  lugar: { x: 0.18, z: -1.3, rot: 0.35 },   // tronco atrás da Clara (m, espaço da Clara, frente = +Z); a copa emoldura a figura
  livre: { raio: 0.82, altura: 2.05 },   // a Clara tem ~1,15 m de largura com o arco (±0,59 m) e ~0,85 m de fundo        // coluna em volta da Clara sem galho, folha ou fruto
  forma: { altura: 1.85, raioCopa: 1.25, centroCopa: 1.1, achatado: 0.78 },   // arbusto na altura da Clara (pedido dele: "na altura dela")
  tronco: { altura: 0.28, raio: 0.042, inclina: 0.10, sapata: 1.6 },
  galhos: { principais: 6, niveis: 3, comp: [0.95, 1.25], abertura: [0.62, 1.05], filhos: [5, 4, 4], encurta: 0.68, tropismo: 0.10, ruido: 0.16 },
  folhas: { passo: 0.036, comp: [0.1, 0.16], larg: 0.62, peciolo: [0.045, 0.08], dobra: 0.22, queda: 0.35 },
  frutos: { pontas: 0.45, cachos: [26, 14], porCacho: [4, 8], comp: 0.042, abertos: 0.32, espinhos: 46, sementes: 26 },
  flores: { pontas: 0.08, cachos: [10, 6], porCacho: [3, 6], raio: 0.024 },
  vento: 0.6,
  // fundo cheio: mais pés de urucum em camadas atrás e dos lados (gerador mais simples, para o iPhone), cada um com sua semente
  fundo: [
    { semente: 21, x: -1.7, z: -2.2, rot: 1.1, tam: 1.1 },
    { semente: 33, x: 1.8, z: -2.4, rot: 2.3, tam: 1.2 },
    { semente: 47, x: 0.3, z: -3.7, rot: 4.0, tam: 1.45 },
    { semente: 58, x: -1.75, z: -0.95, rot: 5.2, tam: 0.8 },
    { semente: 64, x: 1.7, z: -1.05, rot: 0.4, tam: 0.8 },
  ],
  // chão de areia seca em volta da Clara, em malha fina (mais densa perto dela) que o dedo cava e empurra
  areia: { raio: 14, aneis: [72, 46], lados: [144, 92], potencia: 1.7, ondas: 0.006, cor: 0xb98a63, pincel: 0.085, fundo: 0.03, borda: 1.8 },
  // tudo no PLA bege do visualizador (pla-bege: 0xc89770), a mesma paleta do Felipe e do Pedro (antes era o vermelho 0xa60935); mais escuro que ela, para a figura se destacar da copa; frutos e sementes mais perto do tom dela
  urucum: false,   // ele pediu o paredão de falésias no lugar do urucum (31/12); true volta os pés de urucum
  falesia: { z: -5.3, escala: 0.58, larg: 17, curva: 0.028, passo: [0.3, 0.5], linhas: [56, 34], recuo: 0.5 },   // paredão atrás dela (metros na escala da Clara de 1,7 m), do experimento "Falésias de Cotovelo"
  vermelho: 0xc89770, tom: { casca: 0.42, folha: 0.6, fruto: 0.95, dentro: 0.7, semente: 1.1, flor: 0.85 },
};

// ── sorteio determinístico, uma semente derivada por nó ────────────────────────────────
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const derivada = (s, nome) => { let h = 2166136261 ^ s; for (let i = 0; i < nome.length; i++) h = Math.imul(h ^ nome.charCodeAt(i), 16777619); return h >>> 0; };
const entre = (r, a, b) => a + (b - a) * r();

// ── acumulador de malha (posição, normal, uv, cor) ────────────────────────────────────
function Malha() { return { p: [], n: [], uv: [], c: [], i: [], v: 0 }; }
function vert(M, x, y, z, nx, ny, nz, u, v, r, g, b) { M.p.push(x, y, z); M.n.push(nx, ny, nz); M.uv.push(u, v); M.c.push(r, g, b); return M.v++; }

// ── gerador ─────────────────────────────────────────────────────────────────────────
export function gerar(THREE, opcoes = {}) {
  const leve = !!opcoes.leve, Pr = opcoes.P || P, S = Pr.semente;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const casca = Malha(), folha = Malha(), fruto = Malha(), dentro = Malha(), semente = Malha(), flor = Malha();
  const L = Pr.lugar, cosR = Math.cos(L.rot), sinR = Math.sin(L.rot);
  // espaço do gerador: tronco na origem. Clara fica em (-L.x, -L.z) girado
  const paraClara = (p) => V(p.x * cosR + p.z * sinR + L.x, p.y, -p.x * sinR + p.z * cosR + L.z);   // gerador → espaço da Clara (m)
  const bloqueado = (p) => { const q = paraClara(p); return q.y < Pr.livre.altura && Math.hypot(q.x, q.z) < Pr.livre.raio; };
  const copaC = V(0.12, Pr.forma.centroCopa, 0.12);
  const foraCopa = (p) => { const dx = (p.x - copaC.x) / Pr.forma.raioCopa, dy = (p.y - copaC.y) / (Pr.forma.raioCopa * Pr.forma.achatado), dz = (p.z - copaC.z) / Pr.forma.raioCopa; return Math.hypot(dx, dy, dz); };
  const stats = { galhos: 0, folhas: 0, frutos: 0, abertos: 0, flores: 0 };
  const pontas = [];

  // tubo ao longo de pontos com transporte paralelo; raios por ponto; uv: u em volta, v ao longo (m)
  function tubo(pts, rs, lados, cor, sapata) {
    const n = pts.length; if (n < 2) return;
    const T = [], N0 = [], B0 = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; T.push(b.clone().sub(a).normalize()); }
    let nrm = Math.abs(T[0].y) < 0.9 ? V(0, 1, 0).cross(T[0]).normalize() : V(1, 0, 0).cross(T[0]).normalize();
    for (let i = 0; i < n; i++) { if (i > 0) { const ax = T[i - 1].clone().cross(T[i]); const s = ax.length(); if (s > 1e-6) { ax.divideScalar(s); nrm.applyAxisAngle(ax, Math.asin(Math.min(1, s))); } } N0.push(nrm.clone()); B0.push(T[i].clone().cross(nrm).normalize()); }
    const voltas = Math.max(1, Math.round(2 * Math.PI * rs[0] / 0.22));
    let comp = 0; const base = casca.v;
    for (let i = 0; i < n; i++) {
      if (i > 0) comp += pts[i].distanceTo(pts[i - 1]);
      const sh = 0.82 + 0.18 * Math.min(1, comp / 1.5);   // mais escura e úmida perto do chão
      for (let k = 0; k <= lados; k++) {
        const a = k / lados * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        let r = rs[i];
        if (sapata && pts[i].y < 0.18) r *= 1 + (Pr.tronco.sapata - 1) * Math.pow(1 - pts[i].y / 0.18, 2) * (0.75 + 0.25 * Math.cos(5 * a + 0.7));
        const nx = N0[i].x * ca + B0[i].x * sa, ny = N0[i].y * ca + B0[i].y * sa, nz = N0[i].z * ca + B0[i].z * sa;
        vert(casca, pts[i].x + nx * r, pts[i].y + ny * r, pts[i].z + nz * r, nx, ny, nz, k / lados * voltas, comp / 0.35, cor[0] * sh, cor[1] * sh, cor[2] * sh);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < lados; k++) { const a = base + i * (lados + 1) + k, b = a + lados + 1; casca.i.push(a, a + 1, b, a + 1, b + 1, b); }
    // ponta fechada
    const e = pts[n - 1], c0 = vert(casca, e.x + T[n - 1].x * rs[n - 1], e.y + T[n - 1].y * rs[n - 1], e.z + T[n - 1].z * rs[n - 1], T[n - 1].x, T[n - 1].y, T[n - 1].z, 0, comp / 0.35, cor[0], cor[1], cor[2]);
    const ult = base + (n - 1) * (lados + 1); for (let k = 0; k < lados; k++) casca.i.push(ult + k, ult + k + 1, c0);
    stats.galhos++;
  }
  const corCasca = (r) => { const t = r(); return [0.36 + 0.06 * t, 0.29 + 0.04 * t, 0.23 + 0.03 * t]; };

  // galho: cresce em passos, curva pelo tropismo e pelo ruído, é puxado para dentro da copa; para ao entrar na coluna da Clara
  const rG = rng(derivada(S, "galhos"));
  function galho(p0, d0, comp, r0, nivel) {
    const G = Pr.galhos, passo = Math.max(0.05, Math.min(0.16, comp / 9)), pts = [p0.clone()], rs = [];
    const d = d0.clone().normalize(); let p = p0.clone(), L2 = 0;
    // colar: o galho nasce de dentro do pai e alarga na emenda
    while (L2 < comp) {
      const t = L2 / comp;
      const tend = V(entre(rG, -1, 1), entre(rG, -1, 1), entre(rG, -1, 1)).multiplyScalar(G.ruido);
      d.add(tend).add(V(0, G.tropismo * (nivel === 0 ? 0.6 : 1) - (nivel >= 2 ? 0.08 * t : 0), 0));
      const fc = foraCopa(p); if (fc > 0.92) d.add(copaC.clone().sub(p).normalize().multiplyScalar(0.25 * (fc - 0.92) * 4));
      d.normalize();
      const q = p.clone().addScaledVector(d, passo);
      if (bloqueado(q) || q.y < 0.14) break;
      p = q; pts.push(p.clone()); L2 += passo;
    }
    if (pts.length < 2) return;
    const n = pts.length, rFim = Math.max(0.004, r0 * 0.22);
    for (let i = 0; i < n; i++) { const t = i / (n - 1); let r = r0 + (rFim - r0) * Math.pow(t, 0.8); const dd = i * passo; if (nivel > 0 && dd < 3 * r0) r *= 1 + 0.55 * (1 - dd / (3 * r0)) ** 2; rs.push(r); }
    const lados = leve ? (r0 > 0.03 ? 6 : r0 > 0.012 ? 4 : 3) : (r0 > 0.03 ? 10 : r0 > 0.012 ? 7 : 5);
    tubo(pts, rs, lados, corCasca(rG), false);
    const realComp = L2;
    if (nivel < G.niveis) {
      const nf = G.filhos[Math.min(nivel, G.filhos.length - 1)] + (rG() < 0.5 ? 1 : 0);
      let az = rG() * Math.PI * 2;
      for (let j = 0; j < nf; j++) {
        const t = 0.28 + 0.67 * (j + rG() * 0.6) / nf; const i = Math.min(n - 2, Math.floor(t * (n - 1)));
        const pd = pts[i + 1].clone().sub(pts[i]).normalize();
        const perp = Math.abs(pd.y) < 0.95 ? V(0, 1, 0).cross(pd).normalize() : V(1, 0, 0).cross(pd).normalize();
        az += 2.4 + rG() * 0.3; perp.applyAxisAngle(pd, az);
        const ang = entre(rG, G.abertura[0], G.abertura[1]) * (nivel >= 1 ? 0.85 : 1);
        const cd = pd.clone().multiplyScalar(Math.cos(ang)).addScaledVector(perp, Math.sin(ang)); cd.y += 0.15; cd.normalize();
        const cc = realComp * G.encurta * (1 - 0.35 * t) * entre(rG, 0.8, 1.15);
        const cr = rs[i] * entre(rG, 0.5, 0.66);
        const base = pts[i].clone().addScaledVector(pd, -rs[i] * 0.3);   // começa dentro do pai
        galho(base, cd, cc, cr, nivel + 1);
      }
    }
    if (nivel >= G.niveis - 1) pontas.push({ pts, rs, nivel });
  }

  // ── Tronco ───────────────────────────────────────────────────────────────────────
  {
    const rT = rng(derivada(S, "tronco")), T = Pr.tronco, pts = [], rs = [];
    const inc = V(entre(rT, -1, 1), 0, entre(rT, -1, 1)).normalize().multiplyScalar(T.inclina);
    for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(V(inc.x * t * T.altura + 0.02 * Math.sin(t * 5), -0.06 + t * (T.altura + 0.06), inc.z * t * T.altura)); rs.push(T.raio * (1 - 0.22 * t)); }
    tubo(pts, rs, leve ? 10 : 14, [0.34, 0.27, 0.22], true);
    const topo = pts[8];
    // Galhos principais: abrem do alto do tronco curto, um ou dois mais baixos
    const nP = Pr.galhos.principais; let az = rT() * 6.28;
    for (let j = 0; j < nP; j++) {
      az += (Math.PI * 2) / nP + entre(rT, -0.35, 0.35);
      const el = entre(rT, 0.55, 0.95);   // ângulo a partir da vertical
      const d = V(Math.sin(el) * Math.cos(az), Math.cos(el), Math.sin(el) * Math.sin(az));
      const h = j < 2 ? entre(rT, 0.55, 0.8) : 1;   // dois nascem mais baixo no tronco
      const p0 = V(inc.x * h * T.altura, h * T.altura - 0.03, inc.z * h * T.altura);
      galho(p0, d, entre(rT, Pr.galhos.comp[0], Pr.galhos.comp[1]), T.raio * entre(rT, 0.55, 0.7), 0);
    }
    void topo;
  }

  // ── Folhagem: folhas alternas em espiral nos últimos galhos, com pecíolo ───────────
  const rF = rng(derivada(S, "folhas")), F = Pr.folhas;
  // perfil da lâmina: base cordada (lobos atrás do pecíolo), largura máxima perto do primeiro terço, ponta longa
  const perfil = [[0, 0.42, -0.07], [0.12, 0.86, -0.02], [0.28, 1, 0], [0.48, 0.9, 0], [0.66, 0.62, 0], [0.82, 0.32, 0], [0.93, 0.12, 0], [1, 0, 0]];
  function lamina(base, f, up, comp, cor, jovem) {
    const s = f.clone().cross(up).normalize(), nn = s.clone().cross(f).normalize();
    const W = comp * F.larg * 0.5, b0 = folha.v, dobra = F.dobra * (jovem ? 1.6 : 1), queda = F.queda * entre(rF, 0.6, 1.3);
    for (let r = 0; r < perfil.length; r++) {
      const [u, w, atr] = perfil[r];
      for (let k = -1; k <= 1; k++) {
        const x = u * comp + (k !== 0 ? atr * comp : 0), lat = k * w * W;
        const y = -Math.abs(k) * w * W * dobra - queda * u * u * comp;
        const px = base.x + f.x * x + s.x * lat + nn.x * y, py = base.y + f.y * x + s.y * lat + nn.y * y, pz = base.z + f.z * x + s.z * lat + nn.z * y;
        const borda = Math.abs(k) ? 0.9 : 1.04;
        vert(folha, px, py, pz, nn.x, nn.y, nn.z, u, 0.5 + 0.5 * k * w, cor[0] * borda, cor[1] * borda, cor[2] * borda);
      }
    }
    for (let r = 0; r < perfil.length - 1; r++) for (let k = 0; k < 2; k++) { const a = b0 + r * 3 + k, b = a + 3; folha.i.push(a, a + 1, b, a + 1, b + 1, b); }
    stats.folhas++;
  }
  function hsv(h, s, v) { const f = (n) => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; }
  const corFolha = (jovem, velha) => jovem ? hsv(entre(rF, 0.06, 0.16), entre(rF, 0.45, 0.6), entre(rF, 0.42, 0.55))
    : velha ? hsv(entre(rF, 0.12, 0.16), entre(rF, 0.55, 0.7), entre(rF, 0.55, 0.68))
    : hsv(entre(rF, 0.26, 0.33), entre(rF, 0.55, 0.78), entre(rF, 0.2, 0.36));
  for (const pt of pontas) {
    const { pts } = pt, n = pts.length; let acc = 0, ang = rF() * 6.28;
    for (let i = Math.floor(n * 0.2); i < n - 1; i++) {
      acc += pts[i + 1].distanceTo(pts[i]); if (acc < F.passo * (leve ? 2.1 : 1)) continue; acc = 0;
      const p = pts[i], d = pts[i + 1].clone().sub(p).normalize();
      const perp = Math.abs(d.y) < 0.95 ? V(0, 1, 0).cross(d).normalize() : V(1, 0, 0).cross(d).normalize();
      ang += 2.4; perp.applyAxisAngle(d, ang);
      const pd = d.clone().multiplyScalar(0.45).addScaledVector(perp, 0.9).normalize(); pd.y += 0.25; pd.normalize();
      const pl = entre(rF, F.peciolo[0], F.peciolo[1]), pe = p.clone().addScaledVector(pd, pl);
      if (bloqueado(pe)) continue;
      // pecíolo: tubinho triangular avermelhado
      const pm = p.clone().addScaledVector(pd, pl * 0.5); pm.y += pl * 0.08;
      const cp = hsv(entre(rF, 0.0, 0.06), 0.55, entre(rF, 0.3, 0.42));
      tuboFino([p, pm, pe], [0.0022, 0.0018, 0.0014], cp);
      const fdir = pd.clone(); fdir.y -= 0.35; fdir.normalize();
      const up = Math.abs(fdir.y) > 0.95 ? V(1, 0, 0) : V(0, 1, 0);
      const jovem = i > n - 4 && rF() < 0.6, velha = !jovem && rF() < 0.05;
      const comp = entre(rF, F.comp[0], F.comp[1]) * (jovem ? 0.65 : 1);
      if (bloqueado(pe.clone().addScaledVector(fdir, comp))) continue;
      // pequeno desvio por folha, para duas folhas nunca ficarem no mesmo plano
      pe.addScaledVector(perp, (rF() - 0.5) * 0.006);
      lamina(pe, fdir, up, comp, corFolha(jovem, velha), jovem);
    }
  }
  function tuboFino(pts, rs, cor) {
    const lados = 3, b = folha.v, n = pts.length;
    for (let i = 0; i < n; i++) {
      const t = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
      const a1 = Math.abs(t.y) < 0.9 ? V(0, 1, 0).cross(t).normalize() : V(1, 0, 0).cross(t).normalize(), a2 = t.clone().cross(a1);
      for (let k = 0; k < lados; k++) { const a = k / lados * 6.283, nx = a1.x * Math.cos(a) + a2.x * Math.sin(a), ny = a1.y * Math.cos(a) + a2.y * Math.sin(a), nz = a1.z * Math.cos(a) + a2.z * Math.sin(a);
        vert(folha, pts[i].x + nx * rs[i], pts[i].y + ny * rs[i], pts[i].z + nz * rs[i], nx, ny, nz, 0, 0.5, cor[0], cor[1], cor[2]); }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < lados; k++) { const a = b + i * lados + k, a2 = b + i * lados + (k + 1) % lados; folha.i.push(a, a2, a + lados, a2, a2 + lados, a + lados); }
  }

  // ── Frutos: cachos de cápsulas espinhosas nas pontas; algumas abertas com sementes ───
  const rR = rng(derivada(S, "frutos")), R = Pr.frutos;
  const corCaps = () => { const t = rR(); return t < 0.62 ? hsv(entre(rR, 0.97, 1.0) % 1, entre(rR, 0.78, 0.92), entre(rR, 0.62, 0.8)) : t < 0.85 ? hsv(entre(rR, 0.01, 0.04), entre(rR, 0.7, 0.85), entre(rR, 0.42, 0.55)) : hsv(entre(rR, 0.05, 0.08), entre(rR, 0.5, 0.65), entre(rR, 0.3, 0.4)); };
  // forma da cápsula: oval de coração, achatada; t ao longo (0 base, 1 ponta), a em volta
  const capsRaio = (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)), 0.75) * (1 - 0.25 * t) * (t > 0.85 ? 1 - (t - 0.85) * 2.2 : 1);
  function capsula(c, eixo, lado, comp, cor, aberta) {
    const W = comp * 0.44, D = comp * 0.30, nt = leve ? 6 : 8, na = leve ? 8 : 10;
    const e3 = lado.clone().cross(eixo).normalize();
    const ponto = (t, a, esc) => { const r = capsRaio(t) * esc; return c.clone().addScaledVector(eixo, t * comp).addScaledVector(lado, Math.cos(a) * W * r).addScaledVector(e3, Math.sin(a) * D * r); };
    const metade = (a0, a1, giro, malha, dentroSup, corM) => {
      // uma valva (meia casca) girada em torno da dobradiça na base
      const b0 = malha.v, gira = (p) => p.clone().sub(c).applyAxisAngle(e3, giro).add(c);   // dobradiça na base
      for (let i = 0; i <= nt; i++) for (let j = 0; j <= na / 2; j++) {
        const t = i / nt, a = a0 + (a1 - a0) * j / (na / 2);
        const esc = dentroSup ? 0.86 : 1;
        const p = gira(ponto(t, a, esc)), pn = gira(ponto(Math.min(1, t + 0.01), a, esc)), pa = gira(ponto(t, a + 0.01, esc));
        let nrm = pn.sub(p).cross(pa.sub(p)).normalize(); if (dentroSup) nrm.negate();
        if (!isFinite(nrm.x)) nrm = eixo.clone();
        const v = 0.85 + 0.25 * t;
        vert(malha, p.x, p.y, p.z, nrm.x, nrm.y, nrm.z, t, j, corM[0] * v, corM[1] * v, corM[2] * v);
      }
      const m = na / 2 + 1;
      for (let i = 0; i < nt; i++) for (let j = 0; j < na / 2; j++) { const a = b0 + i * m + j, b = a + m; if (dentroSup) malha.i.push(a, a + 1, b, a + 1, b + 1, b); else malha.i.push(a, b, a + 1, a + 1, b, b + 1); }
      return gira;
    };
    const ab = aberta ? entre(rR, 0.28, 0.5) : 0;
    const g1 = metade(-Math.PI / 2, Math.PI / 2, -ab, fruto, false, cor);   // girar em torno de e3 leva o eixo para -lado: a valva de +lado gira com -ab
    const g2 = metade(Math.PI / 2, Math.PI * 1.5, ab, fruto, false, cor);
    if (aberta) {
      const creme = [0.78, 0.62, 0.42];
      metade(-Math.PI / 2, Math.PI / 2, -ab, dentro, true, creme); metade(Math.PI / 2, Math.PI * 1.5, ab, dentro, true, creme);
      // sementes vermelhas grudadas na face interna de cada valva
      const ns = Math.round(R.sementes * (leve ? 0.55 : 1));
      for (const [g, s0] of [[g1, 0], [g2, Math.PI]]) for (let k = 0; k < ns / 2; k++) {
        const t = entre(rR, 0.12, 0.88), a = s0 + entre(rR, -1.1, 1.1);
        const p = g(ponto(t, a, 0.8)), q = g(ponto(t, a, 0.95)), nrm = p.clone().sub(q).normalize();
        grao(p.addScaledVector(nrm, 0.0012), 0.0032 + rR() * 0.0012);
      }
      stats.abertos++;
    }
    // espinhos moles: cones de 3 faces que saem um pouco de dentro da casca
    const ne = Math.round(R.espinhos * (leve ? 0.55 : 1));
    for (let k = 0; k < ne; k++) {
      const t = 0.08 + 0.86 * ((k * 0.618) % 1), a = k * 2.399 + rR() * 0.3;
      const valva = Math.cos(a) >= 0 ? g1 : g2;
      const p = valva(ponto(t, a, 0.97)), q = valva(ponto(t, a, 1.2)), dir = q.sub(p).normalize();
      const L = comp * entre(rR, 0.12, 0.2) * (0.6 + capsRaio(t) * 0.6);
      espinho(p, dir, L, comp * 0.015, [cor[0] * 1.15, cor[1] * 1.1, cor[2] * 1.1]);
    }
    stats.frutos++;
  }
  function espinho(p, d, L, r, cor) {
    const a1 = Math.abs(d.y) < 0.9 ? V(0, 1, 0).cross(d).normalize() : V(1, 0, 0).cross(d).normalize(), a2 = d.clone().cross(a1);
    const pt = p.clone().addScaledVector(d, L); pt.y -= L * 0.15;   // ponta mole, um pouco caída
    const b = fruto.v;
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283, nx = a1.x * Math.cos(a) + a2.x * Math.sin(a), ny = a1.y * Math.cos(a) + a2.y * Math.sin(a), nz = a1.z * Math.cos(a) + a2.z * Math.sin(a);
      vert(fruto, p.x + nx * r, p.y + ny * r, p.z + nz * r, nx, ny, nz, 0, 0, cor[0], cor[1], cor[2]); }
    const tp = vert(fruto, pt.x, pt.y, pt.z, d.x, d.y, d.z, 1, 0, Math.min(1, cor[0] * 1.2), cor[1] * 1.2, cor[2] * 1.2);
    for (let k = 0; k < 3; k++) fruto.i.push(b + k, b + (k + 1) % 3, tp);
  }
  function grao(c, r) {
    // octaedro alongado (semente pequena, quase piramidal)
    const ps = [[1, 0, 0], [-1, 0, 0], [0, 1.25, 0], [0, -1.25, 0], [0, 0, 1], [0, 0, -1]], fs = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
    const h = 0.0 + rR() * 0.035, cor = hsv(h, 0.9, entre(rR, 0.68, 0.85));
    for (const f of fs) { const a = V(...ps[f[0]]), b = V(...ps[f[1]]), d = V(...ps[f[2]]); const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
      for (const q of [a, b, d]) vert(semente, c.x + q.x * r, c.y + q.y * r, c.z + q.z * r, n.x, n.y, n.z, 0, 0, cor[0], cor[1], cor[2]);
      semente.i.push(semente.v - 3, semente.v - 2, semente.v - 1); }
  }
  // ── Flores: cachos rosados de 5 pétalas ─────────────────────────────────────────
  const rL = rng(derivada(S, "flores")), FL = Pr.flores;
  function florzinha(c, n, r) {
    const a1 = Math.abs(n.y) < 0.9 ? V(0, 1, 0).cross(n).normalize() : V(1, 0, 0).cross(n).normalize(), a2 = n.clone().cross(a1), rosa = hsv(entre(rL, 0.92, 0.97), entre(rL, 0.25, 0.45), entre(rL, 0.82, 0.95));
    const cc = vert(flor, c.x, c.y, c.z, n.x, n.y, n.z, 0, 0, 0.95, 0.75, 0.3);
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * 6.283 + rL() * 0.2, w = 0.55;
      const pts = [a - w * 0.5, a, a + w * 0.5].map((q, j) => { const rr = r * (j === 1 ? 1 : 0.8); const lift = r * 0.25; return c.clone().addScaledVector(a1, Math.cos(q) * rr).addScaledVector(a2, Math.sin(q) * rr).addScaledVector(n, lift); });
      const id = pts.map((p) => vert(flor, p.x, p.y, p.z, n.x, n.y, n.z, 1, 0, rosa[0], rosa[1], rosa[2]));
      flor.i.push(cc, id[0], id[1], cc, id[1], id[2]);
    }
    // estames: miolo amarelo em pirâmide baixa
    const top = c.clone().addScaledVector(n, r * 0.35), ti = vert(flor, top.x, top.y, top.z, n.x, n.y, n.z, 0, 0, 0.98, 0.72, 0.22), b = flor.v;
    for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283, p = c.clone().addScaledVector(a1, Math.cos(a) * r * 0.28).addScaledVector(a2, Math.sin(a) * r * 0.28).addScaledVector(n, r * 0.1); vert(flor, p.x, p.y, p.z, n.x, n.y, n.z, 0, 0, 0.9, 0.55, 0.2); }
    for (let k = 0; k < 4; k++) flor.i.push(b + k, b + (k + 1) % 4, ti);
    stats.flores++;
  }
  // cachos nas pontas que apontam para fora/para cima
  // os cachos de cápsulas preferem as pontas do meio para cima da copa, que aparecem no enquadramento da Clara
  const hA = Pr.forma.altura, rO = rng(derivada(S, "ordem")), peso = pontas.map((p) => { const y = p.pts[p.pts.length - 1].y; return (y < 0.35 * hA ? 9 : Math.abs(y - 0.8 * hA)) + rO() * 0.5 * hA; });
  const ordem = pontas.map((p, i) => i).sort((a, b) => peso[a] - peso[b]);
  let nCachos = 0, nFlores = 0; const maxC = R.cachos[leve ? 1 : 0], maxF = FL.cachos[leve ? 1 : 0];
  for (const idx of ordem) {
    const { pts } = pontas[idx], n = pts.length, ponta = pts[n - 1], d = ponta.clone().sub(pts[Math.max(0, n - 3)]).normalize();
    const sorte = rR();
    if (sorte < R.pontas && nCachos < maxC && ponta.y > 0.35 * hA) { nCachos++;
      const nc = Math.round(entre(rR, R.porCacho[0], R.porCacho[1]));
      for (let k = 0; k < nc; k++) {
        const a = k * 2.4 + rR(), sp = 0.035 + 0.05 * rR();
        const pc = ponta.clone().addScaledVector(d, 0.03 + k * 0.012).add(V(Math.cos(a) * sp, 0.02 + 0.05 * rR(), Math.sin(a) * sp));
        if (bloqueado(pc)) continue;
        const eixo = pc.clone().sub(ponta).normalize(); eixo.y += 0.6; eixo.normalize();   // as cápsulas apontam para cima, como no cacho do urucum
        const lado = Math.abs(eixo.y) < 0.95 ? V(0, 1, 0).cross(eixo).normalize() : V(1, 0, 0).cross(eixo).normalize(); lado.applyAxisAngle(eixo, rR() * 6.28);
        tuboFinoCasca([ponta.clone().addScaledVector(d, 0.01), pc], [0.0035, 0.0022]);
        capsula(pc, eixo, lado, R.comp * entre(rR, 0.8, 1.2), corCaps(), rR() < R.abertos);
      }
    } else if (sorte >= R.pontas && sorte < R.pontas + FL.pontas && nFlores < maxF) { nFlores++;
      const nf = Math.round(entre(rL, FL.porCacho[0], FL.porCacho[1]));
      for (let k = 0; k < nf; k++) {
        const a = k * 2.4 + rL(), sp = 0.03 + 0.04 * rL(), pc = ponta.clone().addScaledVector(d, 0.03).add(V(Math.cos(a) * sp, 0.03 + 0.04 * rL(), Math.sin(a) * sp));
        if (bloqueado(pc)) continue;
        const nrm = pc.clone().sub(ponta).normalize(); nrm.y += 0.8; nrm.normalize();
        tuboFinoCasca([ponta.clone(), pc], [0.003, 0.002]);
        florzinha(pc, nrm, FL.raio * entre(rL, 0.85, 1.15));
      }
    }
  }
  function tuboFinoCasca(pts, rs) { tubo(pts, rs, 4, [0.4, 0.3, 0.22], false); stats.galhos--; }

  // ── montagem dos BufferGeometry ─────────────────────────────────────────────────
  const geo = (M, comNormal) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(M.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(M.n, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(M.uv, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(M.c, 3));
    g.setIndex(M.v > 65535 ? new THREE.Uint32BufferAttribute(M.i, 1) : new THREE.Uint16BufferAttribute(M.i, 1));
    if (comNormal) g.computeVertexNormals();
    g.computeBoundingSphere(); return g;
  };
  return {
    geos: { casca: geo(casca, false), folha: geo(folha, false), fruto: geo(fruto, true), dentro: geo(dentro, false), semente: geo(semente, false), flor: geo(flor, false) },
    stats, paraClara: { cos: cosR, sin: sinR, x: L.x, z: L.z },
    tri: [casca, folha, fruto, dentro, semente, flor].reduce((s, M) => s + M.i.length / 3, 0),
  };
}

// ── texturas por código (sem arquivo): cor e relevo da casca, relevo das nervuras da folha ──
function ruido(seed) { const R = rng(seed), T = new Float32Array(4096); for (let i = 0; i < 4096; i++) T[i] = R();
  return (x, y, px, py) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, s = (t) => t * t * (3 - 2 * t), g = (i, j) => T[((((i % px) + px) % px) * 61 + (((j % py) + py) % py) * 17) % 4096];
    const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1), u = s(fx), v = s(fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }; }
function normaisDe(H, w, h, forca, wrap) { const px = new Uint8Array(w * h * 4), at = (x, y) => wrap ? H[((y + h) % h) * w + ((x + w) % w)] : H[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (at(x + 1, y) - at(x - 1, y)) * forca, dy = (at(x, y + 1) - at(x, y - 1)) * forca, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    px[i] = Math.round((-dx / l * 0.5 + 0.5) * 255); px[i + 1] = Math.round((dy / l * 0.5 + 0.5) * 255); px[i + 2] = Math.round((1 / l * 0.5 + 0.5) * 255); px[i + 3] = 255; } return px; }
export function texturas(THREE, leve) {
  const tex = (px, w, h, cor) => { const t = new THREE.DataTexture(px, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  // casca do urucum: lisa, cinza-amarronzada, com lenticelas (pontinhos alongados na horizontal) e fissuras rasas
  const W = leve ? 128 : 256, H = W, h = new Float32Array(W * H), col = new Uint8Array(W * H * 4), n1 = ruido(11), n2 = ruido(23), n3 = ruido(41);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H;
    const placa = n1(u * 6, v * 3, 6, 3) * 0.5 + n1(u * 14, v * 7, 14, 7) * 0.25;
    const rg = 1 - Math.abs(n2(u * 10 + n1(u * 3, v * 3, 3, 3), v * 2, 10, 2) * 2 - 1), fis = -Math.pow(rg, 8) * 0.6;
    const ln = n3(u * 24, v * 60, 24, 60), lent = ln > 0.82 ? (ln - 0.82) * 3 : 0;
    h[y * W + x] = placa + fis + lent * 0.6;
    const k = 0.85 + placa * 0.3 + fis * 0.4 + lent * 0.5, i = (y * W + x) * 4;
    col[i] = Math.min(255, 150 * k); col[i + 1] = Math.min(255, 132 * k); col[i + 2] = Math.min(255, 116 * k); col[i + 3] = 255; }
  const cascaN = tex(normaisDe(h, W, H, 5, true), W, H, false), cascaC = tex(col, W, H, true);
  // folha: u ao longo (0 base, 1 ponta), v de lado a lado (0,5 nervura central); nervuras laterais em arco, pinadas
  const FW = leve ? 128 : 256, FH = leve ? 64 : 128, fh = new Float32Array(FW * FH), nf = ruido(5);
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const u = x / FW, v = y / FH, d = Math.abs(v - 0.5);
    const central = Math.exp(-(d * d) / (2 * 0.014 * 0.014)) * (1 - 0.6 * u);
    const lat = Math.pow(Math.max(0, 1 - Math.abs(((u * 7 - d * 5.5 - d * d * 6) % 1 + 1) % 1 - 0.5) * 2 / 0.1), 2) * (d < 0.46 ? 1 : 0) * (1 - u * 0.5) * 0.5;
    fh[y * FW + x] = central + lat + nf(u * 40, v * 20, 40, 20) * 0.04; }
  const folhaN = tex(normaisDe(fh, FW, FH, 3, false), FW, FH, false); folhaN.wrapS = folhaN.wrapT = THREE.ClampToEdgeWrapping;
  return { cascaN, cascaC, folhaN };
}

// ── materiais: luz ambiente própria (céu/chão) para valer também por cima do ray tracing, vento nas folhas,
//    e a "janela" que abre a copa entre a câmera e a Clara (pontilhado, sem transparência: nada para ordenar) ──
function patch(m, U, vento, semJanela) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT,uVento;varying vec3 vMundo;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n" + (vento ? "{float w=uv.x*uv.x*uVento;vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz;transformed+=vec3(sin(uT*1.7+wp.x*9.+wp.z*7.),sin(uT*2.3+wp.y*11.)*.6,cos(uT*1.3+wp.z*8.))*.008*w;}" : ""))
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvMundo=(modelMatrix*vec4(transformed,1.)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uCam,uAlvo;uniform float uRaio,uCeu;varying vec3 vMundo;")
      .replace("#include <clipping_planes_fragment>", semJanela ? "#include <clipping_planes_fragment>" : `#include <clipping_planes_fragment>
{vec3 ab=uAlvo-uCam;float L2=dot(ab,ab);float t=clamp(dot(vMundo-uCam,ab)/max(L2,1e-8),0.,1.);float d=length(vMundo-(uCam+ab*t));
 float k=smoothstep(uRaio*.78,uRaio,d);if(t<.999){vec2 q=mod(floor(gl_FragCoord.xy),4.);int i=int(q.x)+int(q.y)*4;
 float b=0.;if(i==0)b=0.;else if(i==1)b=8.;else if(i==2)b=2.;else if(i==3)b=10.;else if(i==4)b=12.;else if(i==5)b=4.;else if(i==6)b=14.;else if(i==7)b=6.;else if(i==8)b=3.;else if(i==9)b=11.;else if(i==10)b=1.;else if(i==11)b=9.;else if(i==12)b=15.;else if(i==13)b=7.;else if(i==14)b=13.;else b=5.;
 if(k<(b+.5)/16.)discard;}}`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n{float hy=inverseTransformDirection(normal,viewMatrix).y*.5+.5;reflectedLight.indirectDiffuse+=mix(vec3(.16,.12,.09),vec3(.55,.62,.72),hy)*uCeu*BRDF_Lambert(material.diffuseColor);}");
  };
  m.customProgramCacheKey = () => "urucum" + (vento ? "v" : "") + (semJanela ? "c" : "");
}

// ── Chão de areia: disco polar com anéis mais densos perto da Clara (centro), ondinhas de vento, grão no relevo.
//    cava(a, b): o dedo passa de a até b (m, espaço da areia): afunda um sulco e joga a areia para as bordas
export function areia(THREE, leve, U, env, envI) {
  const Q = P.areia, NA = Q.aneis[leve ? 1 : 0], NL = Q.lados[leve ? 1 : 0], R = Q.raio;
  const raioAnel = (i) => R * Math.pow(i / NA, Q.potencia), anelDe = (r) => NA * Math.pow(Math.max(0, r) / R, 1 / Q.potencia);
  const nv = 1 + NA * NL, pos = new Float32Array(nv * 3), cor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), base = new Float32Array(nv), mexe = new Float32Array(nv);
  const n1 = ruido(91), n2 = ruido(57), c0 = new THREE.Color(Q.cor);
  const ondas = (x, z, r) => { const perto = Math.min(1, Math.max(0, (r - 0.55) / 0.6));   // lisa perto do pedestal, para a sombra e o pé não brigarem com o chão
    const w = Math.sin(x * 21 + z * 6 + n1(x * 1.3 + 50, z * 1.3 + 50, 4096, 4096) * 5) * 0.5 + n2(x * 0.8 + 20, z * 0.8 + 20, 4096, 4096) - 0.5;
    return (w * Q.ondas + (n1(x * 0.35 + 9, z * 0.35 + 9, 4096, 4096) - 0.5) * 0.05 * Math.min(1, r / 3)) * perto - 0.0006; };
  const put = (k, x, z, r) => { const y = ondas(x, z, r); pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; base[k] = y; uv[k * 2] = x / 0.5; uv[k * 2 + 1] = z / 0.5;
    const t = 0.92 + 0.12 * n2(x * 6 + 3, z * 6 + 3, 4096, 4096), b = r > R * 0.8 ? 1 - (r / R - 0.8) * 2.2 : 1; cor[k * 3] = c0.r * t * b; cor[k * 3 + 1] = c0.g * t * b; cor[k * 3 + 2] = c0.b * t * b; };
  put(0, 0, 0, 0);
  for (let i = 1; i <= NA; i++) { const r = raioAnel(i); for (let j = 0; j < NL; j++) { const a = (j + (i % 2) * 0.5) / NL * Math.PI * 2; put(1 + (i - 1) * NL + j, Math.cos(a) * r, Math.sin(a) * r, r); } }
  const id = [], vi = (i, j) => 1 + (i - 1) * NL + ((j % NL) + NL) % NL;
  for (let j = 0; j < NL; j++) id.push(0, vi(1, j + 1), vi(1, j));
  for (let i = 1; i < NA; i++) for (let j = 0; j < NL; j++) { const a = vi(i, j), b = vi(i, j + 1), c = vi(i + 1, j), d = vi(i + 1, j + 1);
    if (i % 2) id.push(a, b, d, a, d, c); else id.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(cor, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(id); g.computeVertexNormals(); g.computeBoundingSphere();
  g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.attributes.normal.setUsage(THREE.DynamicDrawUsage); g.attributes.color.setUsage(THREE.DynamicDrawUsage);
  // grão: relevo fino que repete sem emenda
  const GW = leve ? 128 : 256, hh = new Float32Array(GW * GW), ng = ruido(77);
  for (let y = 0; y < GW; y++) for (let x = 0; x < GW; x++) hh[y * GW + x] = ng(x / GW * 64, y / GW * 64, 64, 64) * 0.7 + ng(x / GW * 23, y / GW * 23, 23, 23) * 0.3;
  const gn = new THREE.DataTexture(normaisDe(hh, GW, GW, 2.2, true), GW, GW, THREE.RGBAFormat); gn.wrapS = gn.wrapT = THREE.RepeatWrapping; gn.minFilter = THREE.LinearMipmapLinearFilter; gn.generateMipmaps = true; gn.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, normalMap: gn, normalScale: new THREE.Vector2(0.6, 0.6), envMap: env, envMapIntensity: envI });
  patch(m, U, false, true);
  const mesh = new THREE.Mesh(g, m); mesh.name = "areia";
  // pincel
  const sujo = { a: 0, b: 0 };
  function golpe(cx, cz, dx, dz) {
    const rb = Q.pincel, rr = rb * Q.borda, r = Math.hypot(cx, cz), i0 = Math.max(1, Math.floor(anelDe(r - rr)) - 1), i1 = Math.min(NA, Math.ceil(anelDe(r + rr)) + 1);
    const lado = (dx || dz) ? [-dz, dx] : [0, 0];
    for (let i = i0; i <= i1; i++) {
      const ra = raioAnel(i), da = ra > 1e-6 ? Math.min(Math.PI, rr / ra * 1.3) : Math.PI, ac = Math.atan2(cz, cx), j0 = Math.floor((ac - da) / (Math.PI * 2) * NL) - 1, j1 = Math.ceil((ac + da) / (Math.PI * 2) * NL) + 1;
      for (let jj = j0; jj <= j1; jj++) {
        const k = vi(i, jj), x = pos[k * 3], z = pos[k * 3 + 2], d = Math.hypot(x - cx, z - cz); if (d > rr) continue;
        let y = pos[k * 3 + 1];
        if (d < rb) { const f = (1 - (d / rb) ** 2) ** 2, alvo = base[k] - Q.fundo * f; if (y > alvo) y += (alvo - y) * 0.55; }
        else { const t = (d - rb) / (rr - rb), f = Math.sin(Math.PI * t) * (1 - t * 0.3); const ld = Math.abs((x - cx) * lado[0] + (z - cz) * lado[1]) / (d || 1); y = Math.min(base[k] + Q.fundo * 0.75, y + Q.fundo * 0.09 * f * (0.5 + ld)); }
        pos[k * 3 + 1] = y; mexe[k] = Math.min(1, mexe[k] + 0.2);
        const esc = 1 - 0.16 * mexe[k], t2 = 0.92 + 0.12 * n2(x * 6 + 3, z * 6 + 3, 4096, 4096); cor[k * 3] = c0.r * t2 * esc; cor[k * 3 + 1] = c0.g * t2 * esc * 0.99; cor[k * 3 + 2] = c0.b * t2 * esc * 0.97;
      }
    }
    sujo.a = 1;
  }
  function cava(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / (Q.pincel * 0.35)));
    for (let s = 1; s <= n; s++) { const t = s / n; golpe(a.x + dx * t, a.z + dz * t, L ? dx / L : 0, L ? dz / L : 0); }
    if (sujo.a) { g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.attributes.normal.needsUpdate = true; sujo.a = 0; }
  }
  function dispose() { g.dispose(); m.dispose(); gn.dispose(); }
  return { mesh, cava, dispose, tri: id.length / 3, pos };
}

// parâmetros de um pé do fundo: dois níveis de galho, folhas mais espaçadas e maiores, menos frutos (pesa menos)
export function pFundo(f) {
  const t = f.tam;
  return Object.assign({}, P, { semente: f.semente, lugar: { x: f.x, z: f.z, rot: f.rot },
    forma: { altura: 1.85 * t, raioCopa: 1.15 * t, centroCopa: 1.05 * t, achatado: 0.8 },
    tronco: { altura: 0.3 * t, raio: 0.045 * t, inclina: 0.12, sapata: 1.6 },
    galhos: Object.assign({}, P.galhos, { principais: 5, niveis: 2, filhos: [6, 5], comp: [0.85 * t, 1.15 * t] }),
    folhas: Object.assign({}, P.folhas, { passo: 0.06, comp: [0.13, 0.2] }),
    frutos: Object.assign({}, P.frutos, { cachos: [10, 5], espinhos: 18, sementes: 10 }),
    flores: Object.assign({}, P.flores, { cachos: [3, 2] }) });
}

// posição no espaço da Clara (m) → espaço do GLB: o GLB da Clara tem 0,269 de altura com o pé em y = 0
// ── paredão de falésia: a mesma forma da costa do experimento "Falésias de Cotovelo" (altura, parede e barro caído),
// aqui em linha reta atrás da Clara e em escala menor; camadas de sedimento nos tons do PLA bege
const _fh = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(5, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
function fn2(x, y = 0) { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (_fh(i, j) * (1 - f) + _fh(i + 1, j) * f) * (1 - g) + (_fh(i, j + 1) * (1 - f) + _fh(i + 1, j + 1) * f) * g; }
const fl = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const fAltura = s => 13.6 + 4.4 * (fn2(s / 38, 1) - .5) + 2.2 * (fn2(s / 10, 2) - .5) + 1.7 * (fl(.35, .65, fn2(s / 4.2, 3)) - .5) * fl(.3, .7, fn2(s / 14, 4)) + 1.0 * (fn2(s / 1.0, 5) - .5);
const fMonte = s => Math.max(0, 13 * (fn2(s / 14, 6) - .44) + 2.2 * (fn2(s / 2.7, 7) - .35)) * fl(.2, .55, fn2(s / 33, 60) + .2);
function fParede(s, y, H) { const v = y / H, m = fMonte(s) * 0.45;
  let o = 1.5 * Math.pow(1 - v, 1.7) + 3.4 * (fn2(s / 19, 8) - .5) + (3.4 * (fn2(s / 6.5 + v * .25, 9) - .5) + 1.7 * (fn2(s / 2.4 + v * .6, 10) - .5)) * (.6 + .4 * fl(1, .7, v)) + .55 * (fn2(s / 2.3, y / 2.6) - .5);
  o -= fl(.965, 1, v) * .35; if (m > y) o += (m - y) * (.95 + .35 * (fn2(s / 3.3, 11) - .5)) + .4 * (fn2(s / 1.3, y / 1.1 + 40) - .5); return o; }
export function falesia(THREE, leve, U, env, envI) {
  const Q = P.falesia, k = Q.escala, ds = Q.passo[leve ? 1 : 0], R = Q.linhas[leve ? 1 : 0], c0 = new THREE.Color(P.vermelho);
  const pos = [], cor = [], idx = []; let ncol = 0;
  for (let s = -Q.larg; s <= Q.larg + 1e-6; s += ds, ncol++) {
    const ss = s / k + 120, H = fAltura(ss);   // ss: o mesmo trecho da costa do experimento, medido na escala dele
    for (let j = 0; j < R; j++) { const a = j / (R - 1), y = H * a, o = fParede(ss, y, H) * Q.recuo;
      const x = s, Y = (y - 0.35 * (1 - a)) * k, z = Q.z + o * k + Q.curva * s * s; pos.push(x, Y, z);   // em arco: de lado a parede continua atrás dela
      const banda = 0.5 + 0.5 * Math.sin(y * 1.9 + fn2(ss / 9, y / 3) * 3.2), estria = fn2(ss * 1.7, y * 0.12), topo = fl(.93, 1, a);
      const lam = fl(.55, .8, fn2(ss / 30, y / 1.3 + 90)) * (0.5 + 0.5 * Math.sin(y * 0.8 + 1.3));   // faixas largas de sedimento, mais claras e mais escuras
      const t = (0.66 + 0.42 * banda) * (0.8 + 0.3 * estria) * (1 - 0.3 * topo) * (0.85 + 0.25 * lam) * (0.92 + 0.1 * fn2(ss / 3, y / 2 + 7));
      cor.push(c0.r * t * 1.04, c0.g * t, c0.b * t * 0.95); } }
  for (let i = 0; i < ncol - 1; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j, b = a + R; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, side: THREE.DoubleSide, envMap: env, envMapIntensity: envI }); patch(m, U, false, true);
  const mesh = new THREE.Mesh(g, m); mesh.name = "falesia"; return { mesh, tri: idx.length / 3 };
}

export function posicionar(THREE, root, arv) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), box = new THREE.Box3();
  root.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld.clone().premultiply(inv))); } });
  const esc = (box.max.y - box.min.y) / P.claraAltura, cGLB = box.getCenter(new THREE.Vector3());
  arv.scale.setScalar(esc); arv.rotation.y = P.lugar.rot; arv.position.set(cGLB.x + P.lugar.x * esc, box.min.y, cGLB.z + P.lugar.z * esc);
  posicionar.ultimo = { box, cGLB, esc };
  return { box, cGLB, esc };
}

export default function criar({ THREE, scene, root, camera, renderer, leve, imersivo, controls: orbita }) {
  // a versão de exposição (#modelo-clara-camarao, endereço dos QR Codes) continua só com a escultura, como estava
  if (!imersivo && typeof document !== "undefined" && document.body && document.body.dataset.expo === "1") return { tick() {}, dispose() {}, ocultar() {}, grupo: null };
  const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const G = P.urucum ? gerar(THREE, { leve }) : { geos: {}, tri: 0, stats: {} }, T = texturas(THREE, leve), g = G.geos;
  const U = { uT: { value: 0 }, uVento: { value: calm ? 0 : P.vento }, uCam: { value: new THREE.Vector3() }, uAlvo: { value: new THREE.Vector3() }, uRaio: { value: 0 }, uCeu: { value: 1.0 } };
  const env = scene.environment || null, envI = scene.environment ? (scene.environmentIntensity ?? 0.7) : 0;
  const std = (o, vento, tom) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(P.vermelho).multiplyScalar(tom), metalness: 0, envMap: env, envMapIntensity: envI }, o)); patch(m, U, vento); return m; };
  const mats = {
    casca: std({ normalMap: T.cascaN, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.42 }, false, P.tom.casca),
    folha: std({ normalMap: T.folhaN, normalScale: new THREE.Vector2(1.0, 1.0), roughness: 0.36, side: THREE.DoubleSide }, true, P.tom.folha),
    fruto: std({ roughness: 0.36 }, false, P.tom.fruto),
    dentro: std({ roughness: 0.4 }, false, P.tom.dentro),
    semente: std({ roughness: 0.3 }, false, P.tom.semente),
    flor: std({ roughness: 0.36, side: THREE.DoubleSide }, true, P.tom.flor),
  };
  // o tronco é tubo fechado, as cápsulas e a face interna das valvas são superfícies de um lado só (FrontSide):
  // em cada pixel só uma delas é desenhada, então não há briga de profundidade entre a casca e o lado de dentro
  const arv = new THREE.Group(); arv.name = "urucum";
  for (const k of Object.keys(g)) { if (!g[k].index.count) continue; const m = new THREE.Mesh(g[k], mats[k]); m.name = "urucum-" + k; arv.add(m); }
  const { box, cGLB } = posicionar(THREE, root, arv);
  // pés do fundo, nos mesmos materiais (a janela pontilhada vale para eles também)
  const fundos = [];
  for (const f of (!P.urucum ? [] : leve ? P.fundo.slice(0, 3) : P.fundo)) {   // no celular, só os três de trás
    const Gf = gerar(THREE, { leve, P: pFundo(f) }), a2 = new THREE.Group(); a2.name = "urucum-fundo";
    for (const k of Object.keys(Gf.geos)) { if (!Gf.geos[k].index.count) continue; const m = new THREE.Mesh(Gf.geos[k], mats[k]); a2.add(m); }
    const esc0 = posicionar.ultimo.esc; a2.scale.setScalar(esc0); a2.rotation.y = f.rot; a2.position.set(cGLB.x + f.x * esc0, box.min.y, cGLB.z + f.z * esc0);
    arv.parent ? arv.parent.add(a2) : fundos.push(a2); G.tri += Gf.tri;
  }
  // sombra de contato da copa (disco suave, sem sombra em tempo real), um pouco abaixo da sombra da Clara
  const sc = document.createElement("canvas"); sc.width = sc.height = 128; const cx = sc.getContext("2d"), gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,.42)"); gr.addColorStop(.55, "rgba(0,0,0,.2)"); gr.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
  const somb = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  somb.rotation.x = -Math.PI / 2; somb.position.set(0.12, 0.0005, 0.12); somb.scale.setScalar(P.forma.raioCopa * 2.3); somb.renderOrder = -1;   // a areia faz o chão: a sombra falsa da copa ficaria embaixo dela, então não entra
  const grupo = new THREE.Group(); grupo.name = "clara-urucum"; grupo.add(arv, ...fundos); scene.add(grupo);
  const A = areia(THREE, leve, U, env, envI); A.mesh.scale.setScalar(posicionar.ultimo.esc); A.mesh.position.set(cGLB.x, box.min.y, cGLB.z); grupo.add(A.mesh);
  const FA = falesia(THREE, leve, U, env, envI); FA.mesh.scale.setScalar(posicionar.ultimo.esc); FA.mesh.position.copy(A.mesh.position); grupo.add(FA.mesh); G.tri += FA.tri;
  // folhas secas caídas na areia (instâncias de uma folha só): mais perto do urucum e em volta dos pés dela; acompanham a areia por baixo
  {
    const NU = 9, Lf = new THREE.BufferGeometry(), vs = [], ns = [], us = [], ix = [];
    for (let a = 0; a <= NU; a++) { const u = a / NU, w = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08 + 0.04)), 0.75) * (1 - 0.35 * u) * 0.5, x = u - 0.12 * Math.sin(Math.PI * u) * 0;
      for (let k = 0; k < 3; k++) { const v = k / 2, z = (v - 0.5) * 2 * w, y = 0.06 * Math.abs(v - 0.5) * 2 * Math.sin(Math.PI * u) + 0.03 * u * u; vs.push(x, y, z); ns.push(0, 1, 0); us.push(u, 0.5 + (v - 0.5) * 2 * Math.max(w, 1e-3) / 0.5 * 0.5); } }
    for (let a = 0; a < NU; a++) for (let k = 0; k < 2; k++) { const q = a * 3 + k, r = q + 3; ix.push(q, r, q + 1, q + 1, r, r + 1); }
    Lf.setAttribute("position", new THREE.Float32BufferAttribute(vs, 3)); Lf.setAttribute("normal", new THREE.Float32BufferAttribute(ns, 3)); Lf.setAttribute("uv", new THREE.Float32BufferAttribute(us, 2)); Lf.setIndex(ix); Lf.computeVertexNormals();
    const mF = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.vermelho).multiplyScalar(P.tom.folha * 1.1), metalness: 0, envMap: env, envMapIntensity: envI, normalMap: T.folhaN, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.6, side: THREE.DoubleSide }); patch(mF, U, false, true);   // sem a janela pontilhada: no chão na frente dela as folhas ficam
    const N = leve ? 110 : 260, inst = new THREE.InstancedMesh(Lf, mF, N); inst.name = "urucum-folhas-chao";
    const rf = rng(777), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), cc = new THREE.Color();
    const lx = P.lugar.x, lz = P.lugar.z, rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0); A.mesh.updateMatrixWorld(true);
    for (let i = 0; i < N; i++) {
      let x, z; const t = rf();
      if (t < 0.5) { const a = rf() * Math.PI * 2, r = Math.sqrt(rf()) * P.forma.raioCopa * 1.25; x = lx + Math.cos(a) * r; z = lz + Math.sin(a) * r; }   // embaixo da copa
      else if (t < 0.78) { const a = rf() * Math.PI * 2, r = 0.42 + rf() * 0.75; x = Math.cos(a) * r; z = Math.sin(a) * r; }   // em volta dos pés da Clara, fora do pedestal
      else { const a = rf() * Math.PI * 2, r = 0.6 + Math.pow(rf(), 0.7) * 3.2; x = Math.cos(a) * r; z = Math.sin(a) * r; }   // espalhadas pelo chão
      if (Math.hypot(x, z) < 0.38) { const k = 0.38 / Math.max(1e-3, Math.hypot(x, z)); x *= k; z *= k; }
      rc.set(pv.set(x, 2, z).applyMatrix4(A.mesh.matrixWorld), dn); const h = rc.intersectObject(A.mesh, false)[0];
      const y = h ? A.mesh.worldToLocal(h.point.clone()).y : 0;
      const sz = 0.09 + rf() * 0.07; e.set((rf() - 0.5) * 0.35, rf() * Math.PI * 2, (rf() - 0.5) * 0.35); q.setFromEuler(e);
      M.compose(pv.set(x, y + 0.004, z), q, sv.set(sz, sz * (0.7 + rf() * 0.6), sz)); inst.setMatrixAt(i, M);
      const sec = rf(); inst.setColorAt(i, cc.setRGB(0.85 + 0.25 * sec, 0.8 + 0.15 * sec, 0.72 + 0.1 * sec));
    }
    inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true; inst.frustumCulled = false; A.mesh.add(inst); G.tri += N * NU * 4;
  }
  const pos = () => { root.updateMatrixWorld(true); grupo.matrix.copy(root.matrixWorld); grupo.matrixAutoUpdate = false; grupo.matrixWorldNeedsUpdate = true; };
  pos();
  const raioGLB = Math.max(box.max.y - box.min.y, box.max.x - box.min.x) * 0.6;   // janela em volta da figura inteira, com folga
  const sw = new THREE.Vector3(), cw = new THREE.Vector3();
  let oculto = false;
  function tick(dt, t) {
    pos(); U.uT.value = t;
    camera.getWorldPosition(cw); U.uCam.value.copy(cw);
    sw.copy(cGLB).applyMatrix4(root.matrixWorld); U.uAlvo.value.copy(sw);
    const s = new THREE.Vector3().setFromMatrixScale(root.matrixWorld).x; U.uRaio.value = raioGLB * s;
  }
  tick(0, 0);
  // arrastar começando na areia cava a areia (a câmera não gira); começando na Clara ou no fundo, a câmera anda como antes;
  // um toque curto numa parte da Clara continua separando a parte (isso é do visualizador)
  const el = renderer && renderer.domElement, ray = new THREE.Raycaster(), nd = new THREE.Vector2(), inv = new THREE.Matrix4(), caixa = new THREE.Box3(), pl = new THREE.Vector3(), _hb = new THREE.Vector3();
  let mexendo = null, ids = new Set(); const CAP = { capture: true };   // antes do OrbitControls
  const naAreia = (e) => {
    const r = el.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(nd, camera);
    A.mesh.updateMatrixWorld(true); inv.copy(A.mesh.matrixWorld).invert();
    const o = ray.ray.origin.clone().applyMatrix4(inv), d = ray.ray.direction.clone().transformDirection(inv);
    if (d.y >= -1e-4) return null; const t = -o.y / d.y; pl.copy(o).addScaledVector(d, t);
    if (Math.hypot(pl.x, pl.z) > P.areia.raio * 0.96) return null;
    const hitW = pl.clone().applyMatrix4(A.mesh.matrixWorld), dist = hitW.distanceTo(ray.ray.origin);
    let frente = false; root.traverse((m) => { if (frente || !m.isMesh || !m.visible) return; caixa.setFromObject(m); const hb = ray.ray.intersectBox(caixa, _hb); if (hb && hb.distanceTo(ray.ray.origin) < dist) frente = true; });
    if (frente) return null;   // uma peça da Clara está na frente (caixa de cada peça, não da figura inteira)
    return pl.clone();
  };
  // a câmera continua girando com o arraste em qualquer lugar; para mexer na areia, segure o dedo nela um instante (~0,3 s) e arraste
  let segura = null;
  const solta = () => { if (segura && segura.timer) clearTimeout(segura.timer); segura = null; };
  const onDown = (e) => { ids.add(e.pointerId); if (ids.size > 1) { solta(); if (mexendo) { mexendo = null; camLivre(true); } return; } if (imersivo || !grupo.visible) return; const p = naAreia(e); if (!p) return;
    solta(); segura = { p, id: e.pointerId, x: e.clientX, y: e.clientY, timer: setTimeout(() => { if (!segura || ids.size !== 1) return; mexendo = { p: segura.p, id: segura.id }; segura = null; camLivre(false); A.cava(mexendo.p, mexendo.p); }, 300) }; };
  const onMove = (e) => { if (segura && e.pointerId === segura.id && Math.hypot(e.clientX - segura.x, e.clientY - segura.y) > 8) solta();   // andou antes: é giro de câmera
    if (!mexendo || e.pointerId !== mexendo.id) return; const p = naAreia(e); if (!p) return; A.cava(mexendo.p, p); mexendo.p = p; };
  const onUp = (e) => { ids.delete(e.pointerId); if (segura && e.pointerId === segura.id) solta(); if (mexendo && e.pointerId === mexendo.id) { mexendo = null; camLivre(true); } };
  const camLivre = (v) => { if (orbita) orbita.enabled = !!v; };   // ao soltar a câmera sempre volta livre
  if (el && !imersivo) { el.addEventListener("pointerdown", onDown, CAP); el.addEventListener("pointermove", onMove, CAP); addEventListener("pointerup", onUp, CAP); addEventListener("pointercancel", onUp, CAP); }
  function dispose() { solta(); if (el) { el.removeEventListener("pointerdown", onDown, CAP); el.removeEventListener("pointermove", onMove, CAP); removeEventListener("pointerup", onUp, CAP); removeEventListener("pointercancel", onUp, CAP); } A.dispose(); scene.remove(grupo); grupo.traverse((o) => { if (o.isMesh && o.name !== "areia") o.geometry.dispose(); }); Object.values(mats).forEach((m) => m.dispose()); T.cascaN.dispose(); T.cascaC.dispose(); T.folhaN.dispose(); }
  function ocultar(v) { oculto = !!v; grupo.visible = !oculto; }
  void renderer; void imersivo;
  return { tick, dispose, ocultar, grupo, P, stats: G.stats, tri: G.tri + A.tri, areia: A };
}
