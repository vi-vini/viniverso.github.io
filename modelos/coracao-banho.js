// Manequim do banho: um corpo gordo, todo preto, com a silhueta brilhando, que se mexe como quem toma banho debaixo do coração.
// O corpo é o corpo base do MakeHuman (MPFB2, CC0 1.0) com os alvos de peso no máximo, com o esqueleto "game engine" de 53 ossos.
// A animação é feita aqui, em código: parado debaixo da água, de cabeça baixa, respirando devagar e trocando o peso de perna.
// Os braços ficam quase no repouso do arquivo, para os ombros não deformarem.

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
  const Eu = new THREE.Euler();
  function rot(nome, x, y, z) { if (osso[nome]) osso[nome].quaternion.setFromEuler(Eu.set(x, y, z)) }

  return {
    corpo, halo,
    tick(t) {
      U.pulso.value = .88 + .12 * Math.sin(t * 2.1);
      for (const b of ossos) b.quaternion.identity();
      const resp = Math.sin(t * 2 * Math.PI / 4.2), peso = Math.sin(t * 2 * Math.PI / 11);   // respiração (4,2 s) e troca do peso entre as pernas (11 s)
      rot("pelvis", 0, peso * .02, peso * .018);
      rot("thigh_l", 0, -peso * .02, -peso * .018); rot("thigh_r", 0, -peso * .02, -peso * .018);
      rot("spine_01", .03, 0, -peso * .01);
      rot("spine_02", .04 + resp * .012, 0, 0);
      rot("spine_03", .1 - resp * .018, 0, 0);
      rot("neck_01", .24, Math.sin(t * .37) * .05, 0);
      rot("head", .3 + resp * .02, Math.sin(t * .29) * .06, Math.sin(t * .23) * .03);
      // braços no repouso do arquivo: o ombro não gira (girar só 0,05 rad já amassa a axila deste corpo); só o cotovelo dobra de leve
      rot("lowerarm_l", -.18, 0, 0); rot("lowerarm_r", -.18, 0, 0);
    },
    dispose() { halo.removeFromParent(); matCorpo.dispose(); matHalo.dispose() },
  };
}
