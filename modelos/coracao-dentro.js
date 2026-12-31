// "Ver por dentro" do chuveiro coração: uma peça sai, a câmera entra no coração e mostra a água da bacia escoando.
// A água é uma malha fixa (grade N x N sobre a bacia) animada por textura de vértices (VAT):
//  - coracao-agua.png: um ladrilho N x N por quadro, ondulação em mm (8 bits, -amp..+amp), simulada e gravada fora do site;
//  - coracao-agua.json: nível médio de cada quadro, agitação, fundo da bacia sob cada vértice (o contorno da água sai dele).
// Tudo em mm do coração montado (espaço de "root"); a câmera é convertida para o mundo a cada quadro.

const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = x => Math.max(0, Math.min(1, x));

function aguaMalha(THREE, J, atlas) {
  const N = J.n, [x0, x1] = J.x, [z0, z1] = J.z, dx = (x1 - x0) / (N - 1), dz = (z1 - z0) / (N - 1);
  const pos = new Float32Array(N * N * 3), ij = new Float32Array(N * N * 2), fundo = new Float32Array(J.fundo);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i; pos[k * 3] = x0 + i * dx; pos[k * 3 + 2] = z0 + j * dz; ij[k * 2] = i; ij[k * 2 + 1] = j;
  }
  const idx = [];
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    const a = j * N + i, b = a + 1, c = a + N, d = c + 1; idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const nrm = new Float32Array(N * N * 3); for (let k = 1; k < nrm.length; k += 3) nrm[k] = 1;
  g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  g.setAttribute("aIJ", new THREE.BufferAttribute(ij, 2));
  g.setAttribute("aFundo", new THREE.BufferAttribute(fundo, 1));
  g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, -120, (z0 + z1) / 2), 200);

  const U = {
    uAtlas: { value: atlas }, uQ: { value: new THREE.Vector3(0, 0, 0) }, uNivel: { value: J.niveis[0] },
    uAmp: { value: J.amp }, uN: { value: N }, uT: { value: J.ladrilhos }, uDx: { value: dx }, uDz: { value: dz },
    uAgit: { value: 0 }, uTempo: { value: 0 }
  };
  const m = new THREE.MeshStandardMaterial({ color: 0x7cc6dd, roughness: .04, metalness: 0, transparent: true, depthWrite: false,
    side: THREE.DoubleSide, envMapIntensity: 1.4 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
attribute vec2 aIJ;attribute float aFundo;
uniform sampler2D uAtlas;uniform vec3 uQ;uniform float uNivel,uAmp,uN,uT,uDx,uDz;
varying float vProf;varying vec2 vMM;
float vatH(vec2 ij,float q){float c=mod(q,uT),r=floor(q/uT);vec2 uv=(vec2(c,r)*uN+clamp(ij,vec2(0.),vec2(uN-1.))+.5)/(uN*uT);return (texture2D(uAtlas,uv).r*2.-1.)*uAmp;}
float vatA(vec2 ij){return mix(vatH(ij,uQ.x),vatH(ij,uQ.y),uQ.z);}`)
      .replace("#include <beginnormal_vertex>", `float hx=vatA(aIJ+vec2(1.,0.))-vatA(aIJ-vec2(1.,0.)),hz=vatA(aIJ+vec2(0.,1.))-vatA(aIJ-vec2(0.,1.));
vec3 objectNormal=normalize(vec3(-hx/(2.*uDx),1.,-hz/(2.*uDz)));
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`)
      .replace("#include <begin_vertex>", `vec3 transformed=vec3(position.x,uNivel+vatA(aIJ),position.z);vProf=transformed.y-aFundo;vMM=transformed.xz;`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying float vProf;varying vec2 vMM;uniform float uAgit,uTempo;`)
      .replace("#include <alphamap_fragment>", `#include <alphamap_fragment>
if(vProf<0.)discard;
diffuseColor.a*=clamp(.2+.62*(1.-exp(-vProf/16.)),0.,.86)*smoothstep(0.,1.2,vProf);
diffuseColor.rgb*=mix(vec3(1.),vec3(.55,.85,.95),clamp(vProf/40.,0.,1.));`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{vec2 p=vMM*.42;float a=(uAgit*3.+.1)*.11;
 vec2 g=vec2(cos(p.x*1.7+uTempo*3.1)+.7*cos(p.x*.9+p.y*1.3-uTempo*2.3)+.4*cos(p.x*3.1-p.y*2.2+uTempo*4.7),
             cos(p.y*1.9-uTempo*2.7)+.7*cos(p.y*1.1-p.x*.8+uTempo*1.9)+.4*cos(p.y*2.9+p.x*2.4-uTempo*4.1))*a;
 normal=normalize(normal+(viewMatrix*vec4(-g.x,0.,-g.y,0.)).xyz);}`)
      .replace("#include <opaque_fragment>", `{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),4.);
 gl_FragColor=vec4(outgoingLight,clamp(diffuseColor.a+fr*.55*step(0.,vProf),0.,.95));}`);
  };
  m.customProgramCacheKey = () => "agua-vat-1";
  const malha = new THREE.Mesh(g, m);
  malha.frustumCulled = false; malha.renderOrder = 2; malha.name = "agua";
  return { malha, U };
}

// ctx: THREE, root, camera, controls, texto(s). D: cfg.dentro do modelo (tudo em mm do coração montado).
export async function dentroPrepara(ctx, D) {
  const { THREE, root, camera, controls } = ctx;
  const base = new URL(D.agua, location.href).href;
  const [J, atlas] = await Promise.all([
    fetch(base + ".json").then(r => { if (!r.ok) throw new Error("agua " + r.status); return r.json() }),
    new THREE.TextureLoader().loadAsync(base + ".png")]);
  atlas.flipY = false; atlas.minFilter = atlas.magFilter = THREE.NearestFilter; atlas.generateMipmaps = false;
  atlas.colorSpace = THREE.NoColorSpace; atlas.needsUpdate = true;
  const { malha, U } = aguaMalha(THREE, J, atlas);
  malha.visible = false; root.add(malha);

  const V = a => new THREE.Vector3(...a);
  const peca = root.getObjectByName(D.peca);
  const saida = V(D.saida || [.35, 1, -.25]).normalize().multiplyScalar(D.distancia || 270);
  const fora = V(D.fora || [230, 40, 120]), foraA = V(D.foraAlvo || [-20, -60, 30]);
  const porta = V(D.porta || [100, -10, 58]), portaA = V(D.portaAlvo || [-30, -95, 30]);
  const dentro = V(D.dentro || [75, -20, 55]), dentroA = V(D.dentroAlvo || [-30, -112, 30]);
  const fim = V(D.fim || [42, -62, 48]), fimA = V(D.fimAlvo || [-15, -150, 30]);
  const vel = D.velocidade || 1.25, DREN = J.duracao / vel, N0 = J.niveis[0], NF = J.niveis[J.quadros - 1];
  // linha do tempo (s): a peça sai, a câmera entra, a água escoa, a câmera sai, a peça volta
  const T1 = 1.8, T2 = T1 + 2.6, T3 = T2 + .6, T4 = T3 + DREN, T5 = T4 + 1.2, T6 = T5 + 2.6, T7 = T6 + 1.6;
  const fovIn = D.fov || 62;           // dentro, uma lente mais aberta dá a sensação de espaço
  const S = { ativo: false, fov: camera.fov, t: 0, A: new THREE.Vector3(), At: new THREE.Vector3(), p0: peca ? peca.position.clone() : null, txt: "" };
  const entra = new THREE.CatmullRomCurve3([fora, porta, dentro]), entraA = new THREE.CatmullRomCurve3([foraA, portaA, dentroA]);
  const sai = new THREE.CatmullRomCurve3([fim, dentro, porta, fora]), saiA = new THREE.CatmullRomCurve3([fimA, dentroA, portaA, foraA]);
  const p = new THREE.Vector3(), a = new THREE.Vector3(), w = new THREE.Vector3(), wa = new THREE.Vector3();
  const local = v => root.worldToLocal(v.clone());
  const texto = s => { if (s !== S.txt) { S.txt = s; ctx.texto(s) } };

  function agua(td) {   // td: segundos de escoamento (0..DREN)
    const f = clamp01(td / DREN) * (J.quadros - 1), q0 = Math.floor(f), q1 = Math.min(J.quadros - 1, q0 + 1), m = f - q0;
    U.uQ.value.set(q0, q1, m);
    U.uNivel.value = J.niveis[q0] + (J.niveis[q1] - J.niveis[q0]) * m;
    U.uAgit.value = J.agitacao[q0] + (J.agitacao[q1] - J.agitacao[q0]) * m;
  }
  const pecaPose = x => { if (peca) peca.position.copy(S.p0).addScaledVector(saida, x) };
  function lente(f) { if (Math.abs(camera.fov - f) > .01) { camera.fov = f; camera.updateProjectionMatrix() } }
  function poe(pp, aa) {
    w.copy(pp); root.localToWorld(w); wa.copy(aa); root.localToWorld(wa);
    camera.position.copy(w); camera.lookAt(wa); controls.target.copy(wa);
  }
  // durante o escoamento: a câmera desce de "dentro" até "fim" na mesma proporção em que a água baixa
  function desce() {
    const u = ease(clamp01((N0 - U.uNivel.value) / (N0 - NF)));
    p.copy(dentro).lerp(fim, u); a.copy(dentroA).lerp(fimA, u);
  }
  function termina() {
    S.ativo = false; pecaPose(0); malha.visible = false; texto(""); lente(S.fov);
    camera.position.copy(root.localToWorld(S.A.clone())); controls.target.copy(root.localToWorld(S.At.clone()));
    camera.lookAt(controls.target); controls.enabled = true; controls.update();
  }
  return {
    get ativo() { return S.ativo }, tempos: { T1, T2, T3, T4, T5, T6, T7 }, nivel: () => U.uNivel.value,
    inicia(direto) {   // direto: já começa dentro, com a peça fora e a água começando a baixar (usado na abertura)
      S.A.copy(local(camera.position)); S.At.copy(local(controls.target)); S.t = 0; S.ativo = true; S.fov = camera.fov;
      controls.enabled = false; malha.visible = true; agua(0); U.uTempo.value = 0;
      if (direto) { S.t = T3; pecaPose(1); this.tick(0) }
    },
    para() { if (S.ativo) termina() },
    tick(dt) {
      if (!S.ativo) return; S.t += dt; const t = S.t; U.uTempo.value += dt;
      if (t < T1) {                     // a peça sai e a câmera vai para o lado aberto
        const x = ease(t / T1); pecaPose(ease(clamp01(t / (T1 * .85))));
        poe(p.copy(S.A).lerp(fora, x), a.copy(S.At).lerp(foraA, x)); agua(0); texto("A peça da frente sai do coração");
      } else if (t < T2) {              // entra pela abertura até ficar sobre a água
        const x = ease((t - T1) / (T2 - T1));
        poe(entra.getPoint(x, p), entraA.getPoint(x, a)); agua(0); lente(S.fov + (fovIn - S.fov) * x); texto("Dentro do coração: a bacia cheia");
      } else if (t < T5) {              // a água escoa pelos furos; a câmera desce junto com o nível
        const td = clamp01((t - T3) / DREN) * DREN; agua(td); desce(); poe(p, a); lente(fovIn);
        const mm = Math.max(0, U.uNivel.value - NF);
        texto(t < T4 && mm > .5 ? `A água escoa pelos ${D.furos || 37} furos · ${Math.round(mm)} mm de água` : "A bacia esvaziou");
      } else if (t < T6) {              // sai pelo mesmo caminho
        const x = ease((t - T5) / (T6 - T5));
        poe(sai.getPoint(x, p), saiA.getPoint(x, a)); lente(fovIn + (S.fov - fovIn) * x); if (x > .35) malha.visible = false; texto("");
      } else if (t < T7) {              // a peça volta e a câmera volta para onde estava
        const x = ease((t - T6) / (T7 - T6)); pecaPose(1 - x);
        poe(p.copy(fora).lerp(S.A, x), a.copy(foraA).lerp(S.At, x));
      } else termina();
    },
    dispose() { if (S.ativo) termina(); root.remove(malha); malha.geometry.dispose(); malha.material.dispose(); atlas.dispose() }
  };
}
