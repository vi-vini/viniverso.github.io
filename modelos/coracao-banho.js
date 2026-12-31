// Manequim do banho: um corpo gordo, todo preto, com só a silhueta externa brilhando, parado debaixo do coração.
// O corpo é o corpo base do MakeHuman (MPFB2, CC0 1.0) com os alvos de peso no máximo e o esqueleto "game engine" de 53 ossos,
// com os braços abaixados e as mãos sobre as coxas já na malha (ombros corrigidos ao abaixar) e um cabelo curto de malha sólida.
// A animação é feita aqui, em código: parado debaixo da água, de cabeça baixa, respirando devagar e trocando o peso de perna.
// Os braços não giram: a pose deles já está no arquivo.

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
// corpo: preto liso, sem brilho na superfície
const FRAG_CORPO = `
void main() { gl_FragColor = vec4(0., 0., 0., 1.); }`;
// halo: uma casca um pouco maior, só as faces de trás, somada à imagem; forte junto do corpo e sumindo para fora.
// Ela se desenha no fundo da cena (profundidade quase 1): só aparece onde não há nada na frente, ou seja, fora da silhueta
// externa do corpo. Braço na frente da barriga ou mão sobre a coxa não acendem linha nenhuma por dentro.
const FRAG_HALO = `
uniform vec3 cor; uniform float forca, pulso;
varying vec3 vN; varying vec3 vV;
void main() {
  float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
  gl_FragColor = vec4(cor * f * forca * pulso, 1.);
  gl_FragDepth = .99999;
}`;

export function banhoPrepara(THREE, o, C = {}) {
  const cor = new THREE.Color(C.cor ?? 0x9fd8ff);
  const U = { cor: { value: cor }, pulso: { value: 1 } };
  const matCorpo = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG_CORPO, uniforms: { esp: { value: 0 } } });
  const matHalo = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG_HALO,
    uniforms: { ...U, esp: { value: C.halo ?? .03 }, forca: { value: C.forca ?? 1.1 } },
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
  const Eu = new THREE.Euler();
  function rot(nome, x, y, z) { if (osso[nome]) osso[nome].quaternion.setFromEuler(Eu.set(x, y, z)) }

  return {
    corpo, halo,
    tick(t) {
      U.pulso.value = .9 + .1 * Math.sin(t * 2.1);
      for (const b of ossos) b.quaternion.identity();
      const resp = Math.sin(t * 2 * Math.PI / 4.2), peso = Math.sin(t * 2 * Math.PI / 11);   // respiração (4,2 s) e troca do peso entre as pernas (11 s)
      rot("pelvis", 0, peso * .02, peso * .018);
      rot("thigh_l", 0, -peso * .02, -peso * .018); rot("thigh_r", 0, -peso * .02, -peso * .018);
      rot("spine_01", .03, 0, -peso * .01);
      rot("spine_02", .04 + resp * .012, 0, 0);
      rot("spine_03", .1 - resp * .018, 0, 0);
      rot("neck_01", .24, Math.sin(t * .37) * .05, 0);
      rot("head", .3 + resp * .02, Math.sin(t * .29) * .06, Math.sin(t * .23) * .03);
      // os braços já vêm abaixados no arquivo, com as mãos sobre as coxas: os ombros não giram aqui
    },
    dispose() { halo.removeFromParent(); matCorpo.dispose(); matHalo.dispose() },
  };
}
