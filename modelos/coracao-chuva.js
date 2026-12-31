// Água do chuveiro coração: um botão liga os jatos que saem dos 37 furos da bacia e caem até o chão.
// O coração sobe até a altura de um chuveiro de verdade (a base a 1,85 m do chão em escala real, logo acima da cabeça do manequim; C.altura) e a câmera vai para a frente,
// com o enquadramento do print que o Vinícius mandou; quando a água é desligada, ele desce e a câmera volta para perto.
// Cada jato é uma fila de gotas alongadas (um InstancedMesh só): perto do furo elas se encostam e formam um filete;
// mais abaixo, a velocidade aumenta, as gotas se separam e o filete vira pingos. No chão, cada jato abre um anel de respingo.
// Tudo em mm, no espaço do modelo (filho de root). A saída de cada furo segue a altura da água: v = cd·√(2·g·h).

const G = 9810;        // gravidade em mm/s²
const PASSO = .011;    // intervalo entre gotas de um mesmo jato (s)
const ALTURA = 1900;   // altura da base do coração até o chão quando a água está ligada (mm)
const T_SOBE = 1.4;    // duração da subida (s)

export async function chuvaPrepara(ctx, C) {
  const { THREE, root, holder, camera, controls } = ctx;
  const dados = await (await fetch(new URL(C.dados, location.href))).json();
  const furos = dados.furos, nivel = C.nivel ?? dados.nivel, cd = C.cd ?? .8;
  const box = new THREE.Box3().setFromObject(root).applyMatrix4(root.matrixWorld.clone().invert());
  const altura = box.max.y - box.min.y, base = box.min.y, alto = C.altura ?? ALTURA;

  // jatos: origem, velocidade inicial, raio
  const jatos = furos.map((f, j) => {
    const h = Math.max(4, nivel - f.c[1]), v = cd * Math.sqrt(2 * G * h);
    const n = new THREE.Vector3(...f.n).normalize();
    return { o: new THREE.Vector3(...f.c).addScaledVector(n, 1.2), v: n.multiplyScalar(v), r: f.d * .42, fase: (j * .618) % 1 };
  });
  // quantas gotas cabem no caminho mais longo (do furo mais alto até o chão com o coração em cima)
  const queda = (j, chao) => { const a = .5 * G, b = -j.v.y, c = chao - j.o.y; return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a) };   // y(t) = o.y + v.y·t − ½·g·t² chega ao chão
  const chaoMax = base - alto;
  const N = Math.ceil(Math.max(...jatos.map(j => queda(j, chaoMax))) / PASSO) + 2;

  const mat = new THREE.MeshStandardMaterial({ color: 0xdcefff, roughness: .04, metalness: 0, transparent: true, opacity: .55, envMapIntensity: 1.6, depthWrite: false });
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), mat, jatos.length * N);
  gotas.instanceMatrix.setUsage(THREE.DynamicDrawUsage); gotas.frustumCulled = false; gotas.renderOrder = 2;
  const matA = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const aneis = new THREE.InstancedMesh(new THREE.RingGeometry(.7, 1, 24).rotateX(-Math.PI / 2), matA, jatos.length * 2);
  aneis.instanceMatrix.setUsage(THREE.DynamicDrawUsage); aneis.frustumCulled = false; aneis.renderOrder = 3;
  aneis.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(jatos.length * 2 * 3), 3);
  const grupo = new THREE.Group(); grupo.add(gotas, aneis); grupo.visible = false; root.add(grupo);

  // manequim (C.manequim): um corpo gordo, preto com a silhueta brilhando, em pé no chão logo abaixo do chuveiro, tomando banho
  // (coracao-banho.js). Só aparece quando o coração já subiu acima da cabeça dele. Não entra em nenhuma conta de câmera.
  const MQ = C.manequim ? { obj: null, banho: null, alturaMm: C.manequim.alturaMm ?? 1730, vivo: true } : null;
  const centro = jatos.reduce((s, j) => s.add(j.o), new THREE.Vector3()).multiplyScalar(1 / jatos.length);   // meio dos furos (mm)
  if (MQ) Promise.all([import("three/addons/loaders/GLTFLoader.js"), import("three/addons/libs/meshopt_decoder.module.js"), import(new URL(C.manequim.js ?? "coracao-banho.js", import.meta.url).href)])
    .then(([{ GLTFLoader }, { MeshoptDecoder }, { banhoPrepara }]) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL(C.manequim.glb, location.href).href)
      .then(g => {
        if (!MQ.vivo) return;
        const o = g.scene; o.name = "manequim";
        const w = root.localToWorld(centro.clone());
        o.position.set(w.x, 0, w.z); o.scale.setScalar(1000 * mmW);   // o arquivo está em metros, os pés em y = 0, de frente para +z
        holder.parent.add(o); o.updateMatrixWorld(true);
        MQ.banho = banhoPrepara(THREE, o, C.manequim); MQ.banho.tick(T);
        o.visible = false; MQ.obj = o; mqVe();
      }))
    .catch(e => console.warn("manequim:", e));
  function mqVe() { if (MQ && MQ.obj) MQ.obj.visible = baseW0 + H * aplicado > (MQ.alturaMm + 20) * mmW }   // aparece com o coração acima da cabeça

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), Z = new THREE.Matrix4().makeScale(0, 0, 0), O = new THREE.Vector3();
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) };

  let T = 0, tLiga = -1, tDesliga = -1, ligada = false, sobe = 0, aplicado = 0, ativo = false;
  const y0 = holder.position.y;
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  // em repouso: onde fica a base no mundo e quanto vale 1 mm (o holder tem a escala do modelo)
  holder.updateMatrixWorld(true);
  const mmW = root.localToWorld(P.set(0, 1, 0)).y - root.localToWorld(O.set(0, 0, 0)).y;
  const baseW0 = root.localToWorld(P.set(0, base, 0)).y;
  const H = alto * mmW - baseW0;                    // quanto o holder sobe para a base ficar a 1,90 m do chão
  // C.quadro fixa a altura usada só no enquadramento (mm), para as mangueiras compridas não mudarem a câmera
  const topoW = alto * mmW + (C.quadro ?? altura) * mmW;          // topo do coração, lá em cima
    // enquadramento com a água ligada, tirado do print que o Vinícius mandou (14/12): câmera de frente e na horizontal,
  // na altura de uma pessoa (47% do topo do coração, ~1,06 m) e a ~4,4 m; o topo fica a 7% da tela e o chão a 88%.
  const MIRA = .47, DIST = 1.81;   // em alturas do conjunto, do chão ao topo do coração
  const A = { t: new THREE.Vector3(), d: 0, dir: new THREE.Vector3() }, B = { t: new THREE.Vector3(), d: 0, dir: new THREE.Vector3() };
  const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), D = new THREE.Vector3();
  let max0 = 0, descendo = false;
  const estado = (e) => { e.t.copy(controls.target); e.d = camera.position.distanceTo(controls.target); e.dir.copy(camera.position).sub(controls.target).normalize() };
  function frente() {   // o fim da subida
    B.t.set(holder.position.x, topoW * MIRA, holder.position.z);
    B.d = topoW * DIST;
    B.dir.set(0, 0, 1);
  }

  function levanta(x) {   // sobe o coração e leva a câmera para a frente, com o chão e o topo dentro da tela; na descida, volta para onde estava
    if (x === aplicado) return;
    if (aplicado === 0) { estado(A); max0 = controls.maxDistance; descendo = false }
    if (x > aplicado) { if (descendo || aplicado === 0) frente(); descendo = false }
    else if (!descendo) { estado(B); descendo = true }
    holder.position.y = y0 + H * x;
    qB.setFromUnitVectors(A.dir, B.dir); qA.identity().slerp(qB, x);
    D.copy(A.dir).applyQuaternion(qA);
    controls.target.lerpVectors(A.t, B.t, x);
    camera.position.copy(controls.target).addScaledVector(D, A.d + (B.d - A.d) * x);
    controls.maxDistance = x > 0 ? Math.max(max0, B.d * 1.8) : max0;
    aplicado = x; holder.updateMatrixWorld(true); mqVe();
  }

  function desenha() {
    // chão (y = 0 do mundo) no espaço do modelo
    const chao = root.worldToLocal(P.set(0, 0, 0)).y + .3;
    let k = 0;
    jatos.forEach((j, ji) => {
      const t0 = T - j.fase * PASSO, kk = Math.floor(t0 / PASSO);
      const vida = queda(j, chao);
      for (let i = 0; i < N; i++, k++) {
        const e = kk - i, te = e * PASSO + j.fase * PASSO, a = T - te;
        const solta = tLiga >= 0 && te >= tLiga && (tDesliga < 0 || te <= tDesliga);
        if (!solta || a < 0 || a > vida) { gotas.setMatrixAt(k, Z); continue }
        const w = hash(e, ji) - .5, w2 = hash(ji, e) - .5;
        P.copy(j.o).addScaledVector(j.v, a); P.y -= .5 * G * a * a;
        P.x += w * 300 * a * a; P.z += w2 * 300 * a * a;   // o filete balança e abre um pouco ao cair
        V.copy(j.v); V.y -= G * a; const vel = V.length();
        const quebra = Math.min(1, Math.max(0, (a - .035) / .08));   // perto do furo é filete; depois, gotas
        const L = vel * PASSO * (.75 - .45 * quebra) + j.r * .6, r = j.r * (1 - .3 * quebra) * (1 + .15 * w);
        Q.setFromUnitVectors(UP, V.normalize()); S.set(r, L, r);
        M.compose(P, Q, S); gotas.setMatrixAt(k, M);
      }
      // respingos: dois anéis por jato, defasados, onde o jato encontra o chão
      for (let q = 0; q < 2; q++) {
        const idx = ji * 2 + q, per = .42, f = ((T + j.fase * per + q * per / 2) % per) / per;
        const te = T - vida - f * per, vivo = tLiga >= 0 && te >= tLiga && (tDesliga < 0 || te <= tDesliga);
        if (!vivo) { aneis.setMatrixAt(idx, Z); continue }
        P.copy(j.o).addScaledVector(j.v, vida); P.y = chao;
        const s = j.r * (2 + 9 * f); S.set(s, 1, s); M.compose(P, Q.identity(), S); aneis.setMatrixAt(idx, M);
        const c = .55 * (1 - f) * (1 - f); aneis.instanceColor.setXYZ(idx, c * .85, c * .93, c);
      }
    });
    gotas.instanceMatrix.needsUpdate = true; aneis.instanceMatrix.needsUpdate = true; aneis.instanceColor.needsUpdate = true;
  }

  const api = {
    get ativo() { return ativo }, get ligada() { return ligada }, get erguido() { return aplicado > 0 }, get subida() { return aplicado }, alturaMm: alto,
    liga() { if (ligada) return; ligada = true; ativo = true; tDesliga = -1; tLiga = T + Math.max(0, (1 - sobe) * T_SOBE * .8); grupo.visible = true },
    desliga(ja) {
      if (ja) { ligada = false; tLiga = tDesliga = -1; sobe = 0; levanta(0); grupo.visible = false; ativo = false; return }
      if (!ligada) return; ligada = false; tDesliga = T;
    },
    tick(dt) {
      if (!ativo) return;
      T += dt;
      // a última gota precisa chegar ao chão antes de o coração descer
      const esvaziou = !ligada && tDesliga >= 0 && T - tDesliga > queda(jatos.reduce((m, j) => j.o.y > m.o.y ? j : m), root.worldToLocal(P.set(0, 0, 0)).y) + .45;
      const alvo = ligada || !esvaziou ? 1 : 0;
      sobe = Math.min(1, Math.max(0, sobe + (alvo ? 1 : -1) * dt / T_SOBE));
      levanta(eio(sobe));
      desenha();
      if (MQ && MQ.banho && MQ.obj.visible) MQ.banho.tick(T);
      if (!ligada && esvaziou && sobe <= 0) { grupo.visible = false; ativo = false; tLiga = tDesliga = -1 }
    },
    dispose() { levanta(0); root.remove(grupo);
      if (MQ) { MQ.vivo = false; if (MQ.banho) MQ.banho.dispose(); if (MQ.obj) { MQ.obj.removeFromParent(); MQ.obj.traverse(m => { if (m.isMesh) m.geometry.dispose() }) } } gotas.geometry.dispose(); aneis.geometry.dispose(); mat.dispose(); matA.dispose() },
  };
  return api;
}
