// Rig da cauda feito em tempo de execução (three.js), sem mexer no GLB.
// A cauda está dentro de uma malha já riggada (no Fury, a "capa", toda presa ao osso "quadril").
// Aqui ela ganha uma cadeia de ossos filha desse osso: assim acompanha o idle e só soma um balanço por cima.
//
// Passos: 1) posições de repouso no mundo; 2) vértices soldados por posição (costuras de UV);
// 3) a cauda é o segundo maior pedaço conexo da malha (o maior é o pano); 4) distância ao longo da
// superfície a partir da base; 5) ossos nos centros de cada trecho; 6) pesos entre ossos vizinhos.

export function caudaLiga(THREE, root, opc = {}) {
  const malha = root.getObjectByName(opc.malha || "capa");
  const quad = root.getObjectByName(opc.osso || "quadril");
  if (!malha || !malha.isSkinnedMesh || !quad) return null;
  const sk = malha.skeleton, qi = sk.bones.indexOf(quad);
  const g = malha.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  if (qi < 0 || !g.index || !si || !sw) return null;
  const N = Math.max(3, Math.min(opc.ossos || 8, 255 - sk.bones.length));
  if (sk.bones.length + N > 256) return null;   // índices de osso em 8 bits
  root.updateMatrixWorld(true);

  // 1) posição de repouso de cada vértice no mundo
  const n = pos.count, P = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { malha.getVertexPosition(i, v); v.applyMatrix4(malha.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z }

  // 2) solda por posição: vértices duplicados nas costuras viram um nó só
  let mn = Infinity, mx = -Infinity;
  for (let i = 0; i < n * 3; i++) { mn = Math.min(mn, P[i]); mx = Math.max(mx, P[i]) }
  const passo = (mx - mn) * 1e-5 || 1e-6, chave = new Map(), sol = new Int32Array(n);
  let m = 0;
  for (let i = 0; i < n; i++) {
    const k = Math.round(P[i * 3] / passo) + "," + Math.round(P[i * 3 + 1] / passo) + "," + Math.round(P[i * 3 + 2] / passo);
    let s = chave.get(k); if (s === undefined) { s = m++; chave.set(k, s) } sol[i] = s;
  }
  const Q = new Float32Array(m * 3);
  for (let i = 0; i < n; i++) Q.set(P.subarray(i * 3, i * 3 + 3), sol[i] * 3);
  const viz = Array.from({ length: m }, () => new Set()), ix = g.index.array;
  for (let t = 0; t < ix.length; t += 3) {
    const a = sol[ix[t]], b = sol[ix[t + 1]], c = sol[ix[t + 2]];
    viz[a].add(b); viz[a].add(c); viz[b].add(a); viz[b].add(c); viz[c].add(a); viz[c].add(b);
  }

  // 3) pedaços conexos; a cauda é o segundo maior
  const comp = new Int32Array(m).fill(-1), tam = [];
  for (let s = 0; s < m; s++) {
    if (comp[s] >= 0) continue;
    const id = tam.length, pilha = [s]; comp[s] = id; let c = 0;
    while (pilha.length) { const a = pilha.pop(); c++; for (const b of viz[a]) if (comp[b] < 0) { comp[b] = id; pilha.push(b) } }
    tam.push(c);
  }
  const ordem = tam.map((c, i) => i).sort((a, b) => tam[b] - tam[a]);
  if (ordem.length < 2) return null;
  const cId = ordem[1];
  const nos = []; for (let s = 0; s < m; s++) if (comp[s] === cId) nos.push(s);

  // 4) base = nó da cauda mais perto do osso do quadril; distância pela superfície (Dijkstra simples)
  const qp = new THREE.Vector3().setFromMatrixPosition(quad.matrixWorld);
  const d2 = s => (Q[s * 3] - qp.x) ** 2 + (Q[s * 3 + 1] - qp.y) ** 2 + (Q[s * 3 + 2] - qp.z) ** 2;
  let base = nos[0]; for (const s of nos) if (d2(s) < d2(base)) base = s;
  const dist = new Float64Array(m).fill(Infinity), feito = new Uint8Array(m); dist[base] = 0;
  const L = (a, b) => Math.hypot(Q[a * 3] - Q[b * 3], Q[a * 3 + 1] - Q[b * 3 + 1], Q[a * 3 + 2] - Q[b * 3 + 2]);
  for (let it = 0; it < nos.length; it++) {
    let a = -1, best = Infinity;
    for (const s of nos) if (!feito[s] && dist[s] < best) { best = dist[s]; a = s }
    if (a < 0) break; feito[a] = 1;
    for (const b of viz[a]) { const nd = dist[a] + L(a, b); if (nd < dist[b]) dist[b] = nd }
  }
  let dmax = 0; for (const s of nos) if (isFinite(dist[s])) dmax = Math.max(dmax, dist[s]);
  if (!(dmax > 0)) return null;

  // 5) ossos: centro dos vértices de cada trecho, do começo à ponta
  const cen = Array.from({ length: N + 1 }, () => [0, 0, 0, 0]);
  for (const s of nos) {
    if (!isFinite(dist[s])) continue;
    const k = Math.min(N, Math.round(dist[s] / dmax * N)), c = cen[k];
    c[0] += Q[s * 3]; c[1] += Q[s * 3 + 1]; c[2] += Q[s * 3 + 2]; c[3]++;
  }
  const pts = [];
  for (let k = 0; k <= N; k++) { const c = cen[k]; if (c[3]) pts.push(new THREE.Vector3(c[0] / c[3], c[1] / c[3], c[2] / c[3])); else pts.push(null) }
  for (let k = 0; k <= N; k++) if (!pts[k]) pts[k] = (pts[k - 1] || new THREE.Vector3().fromArray(Q, base * 3)).clone();
  pts[0].fromArray(Q, base * 3).lerp(pts[0], .5);   // a base fica no começo real da cauda

  const ossos = [], repouso = [], cima = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4();
  let pai = quad;
  for (let k = 0; k < N; k++) {
    const y = pts[k + 1].clone().sub(pts[k]);
    if (y.lengthSq() < 1e-12) y.copy(k ? ossos[k - 1].userData.dir : new THREE.Vector3(0, -1, 0));
    y.normalize();
    // eixo x horizontal e perpendicular à cauda: girar nele sobe/desce; girar em z balança de lado
    const x = new THREE.Vector3().crossVectors(y, cima); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize();
    const z = new THREE.Vector3().crossVectors(x, y).normalize();
    M.makeBasis(x, y, z).setPosition(pts[k]);
    const b = new THREE.Bone(); b.name = "cauda_" + k; b.userData.dir = y;
    pai.updateMatrixWorld(true);
    new THREE.Matrix4().copy(pai.matrixWorld).invert().multiply(M).decompose(b.position, b.quaternion, b.scale);
    pai.add(b); b.updateMatrixWorld(true);
    ossos.push(b); repouso.push(b.quaternion.clone()); pai = b;
  }

  // inversa de cada osso novo: em repouso ele deforma igual ao quadril (a cauda não sai do lugar)
  const Bq = quad.matrixWorld.clone(), Iq = sk.boneInverses[qi];
  const i0 = sk.bones.length;
  for (const b of ossos) { sk.bones.push(b); sk.boneInverses.push(b.matrixWorld.clone().invert().multiply(Bq).multiply(Iq)) }
  if (sk.ibm0) sk.ibm0 = null;
  sk.boneMatrices = new Float32Array(sk.bones.length * 16);
  if (sk.boneTexture) { sk.boneTexture.dispose(); sk.boneTexture = null }

  // 6) pesos: cada vértice da cauda fica entre os dois ossos vizinhos do seu trecho
  // (perto do meio do trecho o peso é todo do osso do trecho; no começo divide com o osso anterior)
  const peso = u => {
    u = Math.min(N - 1e-6, Math.max(0, u)); const k = Math.floor(u), f = u - k;
    const w = f < .5 && k > 0 ? .5 - f : 0;
    return [i0 + k, i0 + Math.max(0, k - 1), w];
  };
  let mudou = 0;
  for (let i = 0; i < n; i++) {
    const s = sol[i]; if (comp[s] !== cId || !isFinite(dist[s])) continue;
    const [b, a, w] = peso(dist[s] / dmax * N);
    si.setXYZW(i, b, a, qi, qi); sw.setXYZW(i, 1 - w, w, 0, 0); mudou++;
  }
  si.needsUpdate = sw.needsUpdate = true;

  // 7) tufo da ponta: cards de pelo de outras malhas (no Fury, nas "pernas") perto do fim da cauda
  // passam a seguir o osso do trecho onde encostam. Cada card vai inteiro, para não se rasgar.
  let tufo = 0;
  const T = opc.tufo;
  if (T && T.malhas) {
    const desde = T.desde ?? .8, raio = (T.raio ?? .05) * dmax;
    const ponta = nos.filter(s => isFinite(dist[s]) && dist[s] / dmax >= desde);
    const w0 = new THREE.Vector3();
    for (const nome of T.malhas) {
      const alvo = root.getObjectByName(nome); if (!alvo) continue;
      alvo.traverse(o => {
        if (!o.isSkinnedMesh || o === malha || !o.geometry.index) return;
        const mat = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!new RegExp(T.material || "pelo|hair", "i").test(mat?.name || "")) return;   // só cards de pelo
        const gg = o.geometry, pp = gg.attributes.position, ii = gg.attributes.skinIndex, ww = gg.attributes.skinWeight, nn = pp.count;
        if (!ii || !ww) return;
        const R = new Float32Array(nn * 3);
        for (let i = 0; i < nn; i++) { o.getVertexPosition(i, w0); w0.applyMatrix4(o.matrixWorld); R[i * 3] = w0.x; R[i * 3 + 1] = w0.y; R[i * 3 + 2] = w0.z }
        // pedaços (cards) desta malha
        const par = new Int32Array(nn); for (let i = 0; i < nn; i++) par[i] = i;
        const raiz = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a] } return a };
        const jx = gg.index.array;
        for (let t2 = 0; t2 < jx.length; t2 += 3) { const a = raiz(jx[t2]), b = raiz(jx[t2 + 1]), c = raiz(jx[t2 + 2]); par[b] = a; par[c] = a }
        const cards = new Map(); for (let i = 0; i < nn; i++) { const r = raiz(i); (cards.get(r) || cards.set(r, []).get(r)).push(i) }
        const escolhidos = [];
        for (const vs of cards.values()) {
          if (vs.length > 400) continue;   // malha grande não é card
          // o centro do card precisa estar encostado na ponta da cauda
          let cx = 0, cy = 0, cz = 0;
          for (const i of vs) { cx += R[i * 3]; cy += R[i * 3 + 1]; cz += R[i * 3 + 2] }
          cx /= vs.length; cy /= vs.length; cz /= vs.length;
          let melhor = Infinity, sMelhor = -1;
          for (const s of ponta) {
            const d = Math.hypot(cx - Q[s * 3], cy - Q[s * 3 + 1], cz - Q[s * 3 + 2]);
            if (d < melhor) { melhor = d; sMelhor = s }
          }
          if (melhor <= raio) escolhidos.push([vs, sMelhor]);
        }
        if (!escolhidos.length) return;
        // osso de referência: o que já move esses vértices (deve ser um só)
        const ref = ii.getX(escolhidos[0][0][0]), sk2 = o.skeleton;
        let base2 = sk2.bones.indexOf(ossos[0]);
        if (base2 < 0) {
          if (sk2.bones.length + N > 256) return;
          base2 = sk2.bones.length;
          const Br = sk2.bones[ref].matrixWorld.clone(), Ir = sk2.boneInverses[ref];
          for (const b of ossos) { sk2.bones.push(b); sk2.boneInverses.push(b.matrixWorld.clone().invert().multiply(Br).multiply(Ir)) }
          if (sk2.ibm0) sk2.ibm0 = null;
          sk2.boneMatrices = new Float32Array(sk2.bones.length * 16);
          if (sk2.boneTexture) { sk2.boneTexture.dispose(); sk2.boneTexture = null }
        }
        for (const [vs, s] of escolhidos) {
          if (vs.some(i => ii.getX(i) !== ref || ww.getX(i) < .99)) continue;   // só cards presos a um osso só, o de referência
          const [b, a, w] = peso(dist[s] / dmax * N);
          for (const i of vs) { ii.setXYZW(i, b - i0 + base2, a - i0 + base2, ref, ref); ww.setXYZW(i, 1 - w, w, 0, 0); tufo++ }
        }
        ii.needsUpdate = ww.needsUpdate = true;
      });
    }
  }

  // movimento: a ponta sobe devagar e volta ao repouso; de lado só um balanço leve.
  // A subida gira cada osso num eixo horizontal perpendicular ao trecho que vai dele até a ponta,
  // então "para cima" é sempre para cima no mundo, mesmo nos trechos curvos. O peso cresce para a ponta.
  // Os dois movimentos vão do repouso a um lado e voltam (nunca passam para baixo nem para dentro do corpo).
  const A = opc.amplitude ?? .012, Av = opc.vertical ?? .03, F = opc.freq ?? .18, fase = opc.fase ?? .35, LD = opc.lado ?? -1;
  const up = new THREE.Vector3(0, 1, 0), wq = new THREE.Quaternion(), eixoSobe = [], eixoLado = new THREE.Vector3(0, 0, 1);
  for (let k = 0; k < N; k++) {
    const d = pts[N].clone().sub(pts[k]);
    let ax = new THREE.Vector3().crossVectors(d, up);
    if (ax.lengthSq() < 1e-10 * Math.max(1, d.lengthSq())) ax = k ? eixoSobe[k - 1].w.clone() : new THREE.Vector3(1, 0, 0);
    ax.normalize();
    ossos[k].getWorldQuaternion(wq);
    eixoSobe.push({ w: ax.clone(), l: ax.clone().applyQuaternion(wq.clone().invert()) });
  }
  const suave = x => x * x * (3 - 2 * x);   // começo e fim sem tranco
  const q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  let t = opc.t0 ?? Math.random() * 10;
  function tick(dt) {
    t += dt;
    for (let k = 0; k < N; k++) {
      const u = (k + 1) / N, peso = u * u * u;                     // quase tudo na metade final
      const fs = 2 * Math.PI * F * t - k * fase;
      const sobe = Av * peso * suave((1 - Math.cos(fs)) / 2);       // 0 → 1 → 0
      const lado = A * u * LD * suave((1 - Math.cos(fs * .62 + 1.3)) / 2);
      q.setFromAxisAngle(eixoSobe[k].l, sobe).multiply(q2.setFromAxisAngle(eixoLado, lado));
      ossos[k].quaternion.copy(repouso[k]).multiply(q);
    }
  }
  return { tick, ossos, vertices: mudou, tufo, comprimento: dmax };
}
