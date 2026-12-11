// "Pôr mangueiras" (coração): em cada bico com rosca, um engate de mangueira de jardim chega, encosta na ponta da rosca
// e rosqueia sozinho (gira e avança um passo de rosca por volta), enquanto a mangueira sai dele e desce até o chão.
// Tudo é gerado em código: um torno (LatheGeometry) para o engate e um tubo (TubeGeometry) para a mangueira.
// A rosca do modelo é G ½ (BSP de meia polegada): 20,955 mm por fora, passo 1,814 mm (14 fios por polegada), 12 mm de comprimento.

const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);          // sai rápido e freia, como o aperto final
const suave = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

export function mangueiraPrepara({ THREE, root, texto = () => {} }, M) {
  const R = Object.assign({ d: 20.955, passo: 1.814, comp: 12 }, M.rosca || {});
  const raioMang = M.raio ?? 9;                         // mangueira de ½″: uns 18 mm por fora
  const leve = !!M.leve;
  root.updateMatrixWorld(true);
  // chão: o ponto mais baixo do coração montado
  const caixa = new THREE.Box3().setFromObject(root).applyMatrix4(root.matrixWorld.clone().invert()), chao = caixa.min.y;   // em mm, no espaço do próprio coração

  const matEngate = new THREE.MeshStandardMaterial({ color: M.corEngate || 0xf0b21a, roughness: .42, metalness: 0 });
  const matMang = new THREE.MeshStandardMaterial({ color: M.corMangueira || 0x2e8b3d, roughness: .33, metalness: 0 });
  const matBorr = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: .7 });

  // engate fêmea: porca com estrias (onde a mão gira), depois o corpo que afina até o espigão da mangueira
  const geoEngate = (() => {
    const p = [], r0 = R.d / 2 + 2.6;
    const pts = [[R.d / 2 + .4, -1], [r0, -1], [r0, 13], [r0 - 1.6, 15], [12.4, 17], [11.6, 24], [raioMang + .8, 25], [raioMang + .8, 30]];
    for (const [r, y] of pts) p.push(new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(p, leve ? 24 : 40);
    const pos = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {               // 12 estrias na porca
      v.fromBufferAttribute(pos, i); if (v.y < -.5 || v.y > 13.5) continue;
      const r = Math.hypot(v.x, v.z); if (r < r0 - .1) continue;
      const k = 1 + .045 * Math.cos(Math.atan2(v.z, v.x) * 12);
      pos.setXYZ(i, v.x * k, v.y, v.z * k);
    }
    g.computeVertexNormals();
    g.rotateX(Math.PI / 2);                             // eixo do torno (Y) vira o eixo do bico (Z local)
    return g;
  })();
  const geoAnel = new THREE.TorusGeometry(R.d / 2 - .6, .9, 6, leve ? 16 : 24);   // vedação de borracha dentro do engate

  const peca = n => root.getObjectByName("peca-" + n) || root;
  const Z = new THREE.Vector3(0, 0, 1);
  const itens = (M.bicos || []).map((b, i) => {
    const pai = peca(b.peca);
    // posição e direção do bico, do espaço do coração (root) para o espaço da peça
    const cR = new THREE.Vector3(...b.c), aR = new THREE.Vector3(...b.a).normalize();
    const toLocal = new THREE.Matrix4().copy(pai.matrixWorld).invert().multiply(root.matrixWorld);
    const c = cR.clone().applyMatrix4(toLocal), a = cR.clone().add(aR).applyMatrix4(toLocal).sub(c).normalize();
    // caminho da mangueira (no espaço do coração): sai reto do bico, faz a curva e deita no chão, indo para longe
    const h = new THREE.Vector3(aR.x, 0, aR.z); if (h.lengthSq() < 1e-4) h.set(1, 0, 0); h.normalize();
    // corda pendurada: sai reto, faz um arco largo (sem dobra) e encosta no chão perto do coração, seguindo por ele
    const lado = new THREE.Vector3(-h.z, 0, h.x).multiplyScalar(i % 2 ? 1 : -1);
    const yc = chao + raioMang;
    const p0 = cR.clone().addScaledVector(aR, R.comp + 18);
    const p1 = cR.clone().addScaledVector(aR, R.comp + 42);
    const p2 = p1.clone().addScaledVector(h, 40).addScaledVector(aR, 10); p2.y = p1.y + Math.max(0, aR.y) * 18 - 14;
    const p3 = cR.clone().addScaledVector(h, 120).addScaledVector(lado, 15); p3.y = yc + (p2.y - yc) * .45;
    const p4 = cR.clone().addScaledVector(h, 175).addScaledVector(lado, 30); p4.y = yc;
    const p5 = cR.clone().addScaledVector(h, 330).addScaledVector(lado, 90); p5.y = yc;
    const curvaR = new THREE.CatmullRomCurve3([p0, p1, p2, p3, p4, p5], false, "centripetal");
    const curva = new THREE.CatmullRomCurve3(curvaR.points.map(p => p.clone().applyMatrix4(toLocal)), false, "centripetal");
    const SEG = leve ? 64 : 110, RAD = leve ? 8 : 12;
    const geoMang = new THREE.TubeGeometry(curva, SEG, raioMang, RAD, false);
    const mang = new THREE.Mesh(geoMang, matMang); mang.castShadow = true; mang.name = "mangueira-" + (i + 1);
    geoMang.setDrawRange(0, 0);
    // o engate vive num grupo alinhado ao bico: z = 0 na base da rosca, z = comp na ponta
    const eixo = new THREE.Group(); eixo.position.copy(c); eixo.quaternion.setFromUnitVectors(Z, a);
    const engate = new THREE.Group(); eixo.add(engate);
    const corpo = new THREE.Mesh(geoEngate, matEngate); corpo.castShadow = true; engate.add(corpo);
    const anel = new THREE.Mesh(geoAnel, matBorr); anel.position.z = 14.2; engate.add(anel);
    const grupo = new THREE.Group(); grupo.name = "mangueiras-" + (i + 1); grupo.add(eixo, mang); grupo.visible = false;
    pai.add(grupo);
    return { grupo, engate, mang, a, SEG, RAD, atraso: i * .45 };
  });

  // tempos de cada mangueira (s): aparece, encosta na rosca, rosqueia, mangueira cresce
  const voltas = R.comp / R.passo;                      // ~6,6 voltas para cobrir 12 mm de rosca
  const A = .35, B = .35, C = 1.8, CRESCE = 2.4;
  const DUR = A + B + C + .25, FIM = Math.max(...itens.map(x => x.atraso), 0) + Math.max(DUR, .2 + CRESCE);
  let t = 0, alvo = 0, ativo = false, postas = false, vel = 1;

  function pose(it, tt) {
    const x = tt - it.atraso;
    it.grupo.visible = x > 0;
    if (x <= 0) return;
    // z do engate: começa 40 mm além da ponta, encosta na ponta (z = comp), depois avança rosqueando até z = 0
    let z, giro = 0, s = 1;
    if (x < A) { s = suave(x / A); z = R.comp + 40 } else if (x < A + B) { z = R.comp + 40 * (1 - suave((x - A) / B)) }
    else { const k = ease((x - A - B) / C); z = R.comp * (1 - k); giro = k * voltas * Math.PI * 2 }
    it.engate.position.z = z; it.engate.rotation.z = -giro; it.engate.scale.setScalar(.6 + .4 * s);
    // a mangueira acompanha o engate e se estende até o chão (não gira: o engate gira solto na mangueira)
    it.mang.position.copy(it.a).multiplyScalar(z);
    const f = suave((x - .2) / CRESCE);
    it.mang.geometry.setDrawRange(0, Math.floor(f * it.SEG) * it.RAD * 6);
  }

  function aplica() { for (const it of itens) pose(it, t) }
  return {
    get ativo() { return ativo },
    get postas() { return postas },
    poe() { alvo = FIM; vel = 1; ativo = true; texto(`Rosqueando as mangueiras: rosca de ½″ (G ½, 14 fios por polegada)`) },
    tira() { alvo = 0; vel = 2.2; ativo = true; texto("") },
    pula() { t = alvo; aplica(); ativo = false; postas = alvo > 0; texto("") },
    tick(dt) {
      if (!ativo) return;
      t += Math.sign(alvo - t) * Math.min(Math.abs(alvo - t), dt * vel);
      aplica();
      if (t === alvo) { ativo = false; postas = alvo > 0; texto("") }
    },
    dispose() {
      for (const it of itens) { it.grupo.removeFromParent(); it.mang.geometry.dispose() }
      geoEngate.dispose(); geoAnel.dispose(); matEngate.dispose(); matMang.dispose(); matBorr.dispose();
    }
  };
}
