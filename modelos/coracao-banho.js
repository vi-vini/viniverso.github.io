// Manequim do banho: um corpo gordo, todo preto, com a silhueta brilhando, que se mexe como quem toma banho debaixo do coração.
// O corpo é o corpo base do MakeHuman (MPFB2, CC0 1.0) com os alvos de peso no máximo, com o esqueleto "game engine" de 53 ossos.
// A animação é feita aqui, em código: a cada ciclo ele lava a cabeça com as duas mãos olhando para a água,
// depois esfrega a barriga e o peito olhando para baixo, com o tronco balançando devagar.
// Ossos no repouso sem rotação: a direção de cada osso no modelo é a mesma do arquivo, e a conta de braço é um IK de dois ossos.

const VERT = `
#include <common>
#include <skinning_pars_vertex>
uniform float esp;
varying vec3 vN; varying vec3 vV;
void main() {
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  transformed += normalize(normal) * esp;
  #include <skinning_vertex>
  vec4 mv = modelViewMatrix * vec4(transformed, 1.);
  vN = normalize(normalMatrix * objectNormal); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
// corpo: preto, com a borda acesa (quanto mais de lado a superfície está para a câmera, mais brilha)
const FRAG_CORPO = `
uniform vec3 cor; uniform float forca, pot, pulso;
varying vec3 vN; varying vec3 vV;
void main() {
  float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), pot);
  gl_FragColor = vec4(cor * f * forca * pulso, 1.);
}`;
// halo: uma casca um pouco maior, só as faces de trás, somada à imagem; forte junto do corpo e sumindo para fora
const FRAG_HALO = `
uniform vec3 cor; uniform float forca, pulso;
varying vec3 vN; varying vec3 vV;
void main() {
  float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  gl_FragColor = vec4(cor * f * forca * pulso, 1.);
}`;

export function banhoPrepara(THREE, o, C = {}) {
  const cor = new THREE.Color(C.cor ?? 0x9fd8ff);
  const U = { cor: { value: cor }, pulso: { value: 1 } };
  const matCorpo = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG_CORPO,
    uniforms: { ...U, esp: { value: 0 }, forca: { value: C.forca ?? 1.6 }, pot: { value: C.pot ?? 2.6 } } });
  const matHalo = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG_HALO,
    uniforms: { ...U, esp: { value: C.halo ?? .022 }, forca: { value: .55 } },
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });

  let corpo = null;
  o.traverse(m => { if (m.isSkinnedMesh && !corpo) corpo = m });
  if (!corpo) throw new Error("sem malha com esqueleto");
  corpo.material.dispose(); corpo.material = matCorpo; corpo.frustumCulled = false; corpo.castShadow = corpo.receiveShadow = false;
  const halo = new THREE.SkinnedMesh(corpo.geometry, matHalo);
  halo.bind(corpo.skeleton, corpo.bindMatrix); halo.frustumCulled = false; halo.renderOrder = 1;
  corpo.parent.add(halo);

  const osso = {}; for (const b of corpo.skeleton.bones) osso[b.name] = b;
  const ossos = corpo.skeleton.bones;
  o.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(o.matrixWorld).invert();
  const pm = n => new THREE.Vector3().setFromMatrixPosition(osso[n].matrixWorld).applyMatrix4(inv);   // posição no espaço do arquivo (m)
  const braco = ["l", "r"].map(s => {
    const S = pm("upperarm_" + s), E = pm("lowerarm_" + s), H = pm("hand_" + s);
    return { s, sx: s === "l" ? 1 : -1, a: S.distanceTo(E), b: E.distanceTo(H), dirU: E.clone().sub(S).normalize(), dirF: H.clone().sub(E).normalize() };
  });

  const Qp = new THREE.Quaternion(), Qm = new THREE.Quaternion(), Qo = new THREE.Quaternion(), Eu = new THREE.Euler();
  const vS = new THREE.Vector3(), vH = new THREE.Vector3(), vE = new THREE.Vector3(), n = new THREE.Vector3(), p = new THREE.Vector3(), d = new THREE.Vector3();
  const lerp = (a, b, k) => a + (b - a) * k, suave = k => k * k * (3 - 2 * k);
  // rotação do pai no espaço do arquivo
  function qPai(b) { b.parent.getWorldQuaternion(Qp); o.getWorldQuaternion(Qo); return Qp.premultiply(Qo.invert()) }
  // gira o osso para que a direção dele no repouso aponte para "dir" (espaço do arquivo)
  function aponta(b, repouso, dir) {
    Qm.setFromUnitVectors(repouso, dir.clone().normalize());
    b.quaternion.copy(qPai(b).invert().multiply(Qm)); b.updateMatrixWorld(true);
  }
  function rot(nome, x, y, z) { osso[nome].quaternion.setFromEuler(Eu.set(x, y, z)) }

  // alvos do pulso: cabeça (lavando o cabelo) e barriga (esfregando)
  function alvo(br, t, fase) {
    const sx = br.sx, w = t * 7.5 + (sx > 0 ? 0 : Math.PI);
    const cab = [sx * .12 + Math.cos(w) * .025, 1.665 + Math.sin(w) * .02, -.07 + Math.sin(w * .5) * .02];
    const bar = [sx * .13 + Math.cos(w * .8) * .04, 1.03 + Math.sin(w * .8) * .04 + (sx > 0 ? .1 : 0), .08];
    const poloC = [sx, .35, .35], poloB = [sx, -.5, -.5];
    return { h: vH.set(lerp(cab[0], bar[0], fase), lerp(cab[1], bar[1], fase), lerp(cab[2], bar[2], fase)),
             polo: p.set(lerp(poloC[0], poloB[0], fase), lerp(poloC[1], poloB[1], fase), lerp(poloC[2], poloB[2], fase)) };
  }
  // IK de dois ossos: cotovelo no plano do polo
  function braca(br, t, fase) {
    const { h, polo } = alvo(br, t, fase);
    vS.setFromMatrixPosition(osso["upperarm_" + br.s].matrixWorld).applyMatrix4(inv);
    d.subVectors(h, vS); const L0 = d.length(), L = Math.min(br.a + br.b - 1e-3, Math.max(Math.abs(br.a - br.b) + 1e-3, L0));
    n.copy(d).normalize();
    const ao = (br.a * br.a + L * L - br.b * br.b) / (2 * L), hh = Math.sqrt(Math.max(0, br.a * br.a - ao * ao));
    polo.addScaledVector(n, -polo.dot(n)).normalize();
    vE.copy(vS).addScaledVector(n, ao).addScaledVector(polo, hh);
    aponta(osso["upperarm_" + br.s], br.dirU, d.subVectors(vE, vS));
    const hAlvo = vS.clone().addScaledVector(n, L);
    aponta(osso["lowerarm_" + br.s], br.dirF, d.subVectors(hAlvo, vE));
    rot("hand_" + br.s, Math.sin(t * 7.5) * .15, 0, br.sx * (.25 - .35 * fase));
  }

  const CICLO = C.ciclo ?? 9;   // s: cabeça, transição, barriga, transição
  return {
    corpo, halo,
    tick(t) {
      const c = (t % CICLO) / CICLO;
      const fase = suave(c < .42 ? 0 : c < .5 ? (c - .42) / .08 : c < .92 ? 1 : 1 - (c - .92) / .08);   // 0 = cabeça, 1 = barriga
      U.pulso.value = .88 + .12 * Math.sin(t * 2.1);
      for (const b of ossos) b.quaternion.identity();
      const bal = Math.sin(t * .9);
      rot("pelvis", 0, bal * .05, Math.sin(t * .45) * .025);
      rot("thigh_l", 0, -bal * .05, -Math.sin(t * .45) * .025); rot("thigh_r", 0, -bal * .05, -Math.sin(t * .45) * .025);
      rot("spine_01", lerp(-.04, .1, fase), bal * .07, Math.sin(t * .6) * .03);
      rot("spine_03", lerp(-.06, .08, fase), bal * .05, 0);
      rot("neck_01", lerp(-.18, .2, fase), Math.sin(t * .7) * .1, 0);
      rot("head", lerp(-.28, .3, fase) + Math.sin(t * 7.5) * .03 * (1 - fase), Math.sin(t * .7) * .12, Math.sin(t * 1.3) * .05);
      o.updateMatrixWorld(true);
      for (const br of braco) braca(br, t, fase);
    },
    dispose() { halo.removeFromParent(); matCorpo.dispose(); matHalo.dispose() },
  };
}
