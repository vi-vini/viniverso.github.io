// Mangueiras do coração, no espigão (como no relatório do chuveiro, 14/12): os 3 bicos são espigões de ½″ com 5 anéis,
// a mangueira entra empurrada até encostar no vaso e uma abraçadeira de inox aperta entre o 2º e o 4º anel.
// O modelo 3D ainda tem os bicos antigos com rosca G ½: o código apaga a rosca da casca e desenha o espigão no lugar,
// já quando o modelo abre. "Pôr mangueiras" anima o encaixe; tudo é gerado em código (torno, tubo e cilindros).
//
// Espigão (mm, ao longo do eixo do bico, z = 0 na ponta do vaso): 3 de pescoço, 5 anéis com passo de 4,6
// (Ø16,5 no anel, Ø15 na raiz, face de trás a 45° virada para o vaso, rampa para a ponta), 1 de ponta com Ø13,8, furo de Ø10.

const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
const suave = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
// empurrão: anda com esforço, um pequeno tranco em cada um dos 5 anéis (sempre para a frente)
const empurra = x => { const e = suave(x); return e + .025 * Math.sin(Math.PI * 2 * 5 * e) };

export function mangueiraPrepara({ THREE, root, texto = () => {} }, M) {
  const E = Object.assign({ aneis: 5, passo: 4.6, rAnel: 8.25, rRaiz: 7.5, rPonta: 6.9, rFuro: 5, pescoco: 3, ponta: 1, rosca: { r: 10.9, z: 12.8 } }, M.espigao || {});
  const L = E.pescoco + E.aneis * E.passo + E.ponta;    // 27 mm
  const raioMang = M.raio ?? 10;                        // mangueira de ½″ esticada no espigão: uns 20 mm por fora
  const leve = !!M.leve;
  root.updateMatrixWorld(true);
  const rootInv = root.matrixWorld.clone().invert();
  const caixa = new THREE.Box3().setFromObject(root).applyMatrix4(rootInv), topo = caixa.max.y;

  const matMang = new THREE.MeshStandardMaterial({ color: M.corMangueira || 0xc21a1f, roughness: .33, metalness: 0, side: THREE.DoubleSide });
  const ESTICA = M.estica ?? 6000;                      // 6 m de mangueira subindo: sempre sai do quadro
  const geoExt = new THREE.CylinderGeometry(raioMang, raioMang, ESTICA, leve ? 10 : 16, 1, true); geoExt.translate(0, ESTICA / 2, 0);
  const matInox = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: .3, metalness: 1, side: THREE.DoubleSide });

  // perfil do espigão (raio, z), fechado: colar na ponta do vaso, pescoço, 5 anéis, ponta e o furo por dentro
  const perfil = [[E.rFuro, 0], [10.7, 0], [10.7, .8], [E.rRaiz, .8], [E.rRaiz, E.pescoco]];
  for (let k = 0; k < E.aneis; k++) {
    const z0 = E.pescoco + k * E.passo, d = E.rAnel - E.rRaiz;
    perfil.push([E.rAnel, z0 + d]);                     // face de trás a 45°, virada para o vaso (segura a mangueira)
    perfil.push([E.rRaiz + .05, z0 + E.passo - .05]);   // rampa até o próximo anel (por onde a mangueira entra)
  }
  perfil.push([E.rPonta, L - E.ponta], [E.rPonta, L], [E.rFuro, L], [E.rFuro, 0]);
  const geoEsp = new THREE.LatheGeometry(perfil.map(([r, z]) => new THREE.Vector2(r, z)), leve ? 28 : 48);
  geoEsp.rotateX(Math.PI / 2);                          // eixo do torno (Y) vira o eixo do bico (Z local)

  // abraçadeira: cinta de inox, a caixinha do parafuso e o parafuso sem-fim
  const RC = raioMang + .9, HC = 8;
  const geoCinta = new THREE.CylinderGeometry(RC, RC, HC, leve ? 32 : 56, 1, true); geoCinta.rotateX(Math.PI / 2);
  const geoCaixa = new THREE.BoxGeometry(11, 5, HC + 1.5);
  const geoParaf = new THREE.CylinderGeometry(2.1, 2.1, 15, 12); geoParaf.rotateZ(Math.PI / 2);
  const geoCabeca = new THREE.CylinderGeometry(3.4, 3.4, 2.2, 6); geoCabeca.rotateZ(Math.PI / 2);

  const peca = n => root.getObjectByName("peca-" + n) || root;
  const Z = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const extras = [], apagados = [];

  // apaga a rosca antiga da casca: triângulos cujos 3 vértices estão dentro do cilindro da rosca
  function apagaRosca(pai, cR, aR) {
    pai.traverse(o => {
      if (!o.isMesh || !o.geometry.index || !/^casca/.test(o.parent.name)) return;
      const g = o.geometry, p = g.attributes.position, ix = g.index; m4.multiplyMatrices(rootInv, o.matrixWorld);
      const dentro = new Uint8Array(p.count);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m4).sub(cR); const z = v.dot(aR);
        dentro[i] = z > .4 && z < E.rosca.z && v.lengthSq() - z * z < E.rosca.r * E.rosca.r ? 1 : 0;
      }
      const novo = [];
      for (let t = 0; t < ix.count; t += 3) { const a = ix.getX(t), b = ix.getX(t + 1), c = ix.getX(t + 2); if (!(dentro[a] && dentro[b] && dentro[c])) novo.push(a, b, c) }
      if (novo.length === ix.count) return;
      apagados.push({ g, ix });
      g.setIndex(new THREE.BufferAttribute(p.count > 65535 ? new Uint32Array(novo) : new Uint16Array(novo), 1));
    });
  }
  // material do espigão: o mesmo PETG da casca (sem os mapas de AO e espessura, que são da malha da casca)
  function matEspigao(pai) {
    let casca = null; pai.traverse(o => { if (!casca && o.isMesh && /^casca/.test(o.parent.name)) casca = o });
    if (!casca) return new THREE.MeshStandardMaterial({ color: 0xcfeef2, roughness: .14, transparent: true, opacity: .6 });
    const m = casca.material.clone(); m.aoMap = null; if ("thicknessMap" in m) m.thicknessMap = null;
    if (m.thickness) m.thickness *= casca.matrixWorld.getMaxScaleOnAxis() / pai.matrixWorld.getMaxScaleOnAxis() * .5;
    m.needsUpdate = true; extras.push(m); return m;
  }

  const itens = (M.bicos || []).map((b, i) => {
    const pai = peca(b.peca);
    const cR = new THREE.Vector3(...b.c), aR = new THREE.Vector3(...b.a).normalize();
    const toLocal = new THREE.Matrix4().copy(pai.matrixWorld).invert().multiply(root.matrixWorld);
    const c = cR.clone().applyMatrix4(toLocal), a = cR.clone().add(aR).applyMatrix4(toLocal).sub(c).normalize();
    apagaRosca(pai, cR, aR);
    const q = new THREE.Quaternion().setFromUnitVectors(Z, a);
    const esp = new THREE.Mesh(geoEsp, matEspigao(pai)); esp.position.copy(c); esp.quaternion.copy(q); esp.name = "espigao-" + (i + 1);
    pai.add(esp);
    // caminho da mangueira (espaço do coração): reta por cima do espigão, curva larga para fora e sobe acima do coração
    const h = new THREE.Vector3(aR.x, 0, aR.z); if (h.lengthSq() < 1e-4) h.set(1, 0, 0); h.normalize();
    const lado = new THREE.Vector3(-h.z, 0, h.x).multiplyScalar(i % 2 ? 1 : -1);
    const em = z => cR.clone().addScaledVector(aR, z);
    const p1 = em(L + 37);
    const p2 = p1.clone().addScaledVector(h, 30); p2.y = p1.y + 22 + Math.max(0, aR.y) * 20;
    // depois da curva, sobe reta (esticada) e continua num trecho reto bem longo, que sai por cima do quadro
    const p3 = p2.clone().addScaledVector(h, 12).addScaledVector(lado, 4); p3.y = Math.max(p2.y + 55, (p2.y + topo) * .5);
    const p4 = p3.clone(); p4.y = Math.max(p3.y + 60, topo + 40);
    const p5 = p4.clone(); p5.y = p4.y + 120;
    const curvaR = new THREE.CatmullRomCurve3([em(1), em(L * .5), em(L + 13), p1, p2, p3, p4, p5], false, "centripetal");
    const curva = new THREE.CatmullRomCurve3(curvaR.points.map(p => p.clone().applyMatrix4(toLocal)), false, "centripetal");
    const SEG = leve ? 72 : 130, RAD = leve ? 10 : 16;
    const geoMang = new THREE.TubeGeometry(curva, SEG, raioMang, RAD, false);
    const mang = new THREE.Mesh(geoMang, matMang); mang.castShadow = true; mang.name = "mangueira-" + (i + 1);
    geoMang.setDrawRange(0, 0);
    // trecho reto de cima: um cilindro vertical a partir do fim do tubo, ESTICA mm para cima (muito além do quadro da água)
    const ext = new THREE.Mesh(geoExt, matMang); ext.position.copy(p5.clone().applyMatrix4(toLocal));
    ext.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p5.clone().add(new THREE.Vector3(0, 1, 0)).applyMatrix4(toLocal).sub(ext.position).normalize());
    ext.scale.y = 0; ext.visible = false; mang.add(ext);
    // a abraçadeira vive num grupo alinhado ao bico: z = 0 na ponta do vaso
    const eixo = new THREE.Group(); eixo.position.copy(c); eixo.quaternion.copy(q);
    const abr = new THREE.Group(), aro = new THREE.Group(); abr.add(aro); eixo.add(abr);
    aro.add(new THREE.Mesh(geoCinta, matInox));
    const caixaM = new THREE.Mesh(geoCaixa, matInox); caixaM.position.y = RC + 2.2; aro.add(caixaM);
    const paraf = new THREE.Group(); paraf.position.y = RC + 4.6; aro.add(paraf);
    paraf.add(new THREE.Mesh(geoParaf, matInox)); const cab = new THREE.Mesh(geoCabeca, matInox); cab.position.x = 8; paraf.add(cab);
    abr.traverse(o => { if (o.isMesh) o.castShadow = true });
    const grupo = new THREE.Group(); grupo.name = "mangueiras-" + (i + 1); grupo.add(eixo, mang); grupo.visible = false;
    pai.add(grupo);
    return { grupo, abr, aro, paraf, mang, ext, a, SEG, RAD, atraso: i * .45 };
  });

  // tempos (s): aparece, chega na ponta do espigão, é empurrada até o vaso, a abraçadeira desce e aperta
  const A = .3, B = .3, C = 1.5, D = .45, F = 1.0, CRESCE = 2.4, LONGE = 44, ZC = E.pescoco + 2.5 * E.passo;   // entre o 2º e o 4º anel
  const DUR = A + B + C + D + F, FIM = Math.max(...itens.map(x => x.atraso), 0) + Math.max(DUR, .2 + CRESCE);
  let t = 0, alvo = 0, ativo = false, postas = false, vel = 1;

  function pose(it, tt) {
    const x = tt - it.atraso;
    it.grupo.visible = x > 0;
    if (x <= 0) return;
    // off: quanto a boca da mangueira ainda está além do encosto (no vaso, z = 1)
    let off, zc, aperto = 0;
    if (x < A) off = LONGE;
    else if (x < A + B) off = LONGE - (LONGE - L + 1) * ease((x - A) / B);
    else off = (L - 1) * (1 - empurra((x - A - B) / C));
    const x2 = x - A - B - C;
    if (x2 < 0) zc = 1 + off + 26;                      // a abraçadeira vem solta na mangueira, um pouco atrás da boca
    else { zc = 27 + (ZC - 27) * suave(x2 / D); aperto = suave((x2 - D) / F) }
    it.mang.position.copy(it.a).multiplyScalar(off);
    it.abr.position.z = zc;
    const s = 1.14 - .14 * aperto; it.aro.scale.set(s, s, 1);
    it.paraf.rotation.x = -aperto * Math.PI * 2 * 6;     // umas 6 voltas no parafuso
    it.abr.visible = x > A * .5;
    const f = suave((x - .1) / CRESCE), g = Math.min(1, f / .8);   // 80% do tempo no tubo, o resto no trecho reto que sobe
    it.mang.geometry.setDrawRange(0, Math.floor(g * it.SEG) * it.RAD * 6);
    const e = Math.max(0, (f - .8) / .2); it.ext.visible = e > 0; it.ext.scale.y = Math.max(1e-4, e);
  }

  function aplica() { for (const it of itens) pose(it, t) }
  return {
    get ativo() { return ativo },
    get postas() { return postas },
    poe() { alvo = FIM; vel = 1; ativo = true; texto(`Empurrando as mangueiras no espigão de ½″ (5 anéis) até encostar no vaso, e apertando a abraçadeira`) },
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
      const esps = []; root.traverse(o => { if (/^espigao-/.test(o.name)) esps.push(o) }); esps.forEach(o => o.removeFromParent());
      for (const { g, ix } of apagados) g.setIndex(ix);
      for (const g of [geoEsp, geoCinta, geoCaixa, geoParaf, geoCabeca, geoExt]) g.dispose();
      for (const m of [matMang, matInox, ...extras]) m.dispose();
    }
  };
}
