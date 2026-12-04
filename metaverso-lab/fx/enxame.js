// Enxame de borboletas: uma única malha instanciada animada por VAT (uma chamada de desenho para todas).
// Cada borboleta tem fase e ritmo de asa próprios; o voo é um passeio suave em volta de um centro.
import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";
import { materialVAT, geometriaVAT, texturaDados, centralizarVAT } from "./vat.js";

export async function criarEnxame({ pasta = "dados/vat/", quantidade = 300, centro = new THREE.Vector3(), centros = null, raio = 25, altura = [1, 8], tamanho = 0.35, atlas = null } = {}) {
  const [fbx, exr, nrm, info] = await Promise.all([
    new FBXLoader().loadAsync(pasta + "borboleta.fbx"),
    new EXRLoader().loadAsync(pasta + "borboleta_vat.exr"),
    new EXRLoader().loadAsync(pasta + "borboleta_vnrm.exr"),
    fetch(pasta + "borboleta-remap_info.json").then((r) => r.json()),
  ]);
  const R = info["os-remap"];
  let malha; fbx.traverse((o) => { if (o.isMesh && !malha) malha = o; });
  const geo = geometriaVAT(malha.geometry.clone());
  // o FBX vem do Blender (Z para cima) com rotação -90° em X na raiz; aplica isso na geometria
  const C = centralizarVAT(texturaDados(exr), geo, { min: R.Min, max: R.Max, quadros: R.Frames });
  const caixa = new THREE.Box3().setFromBufferAttribute(geo.attributes.position);
  const cen = caixa.getCenter(new THREE.Vector3()), tam = caixa.getSize(new THREE.Vector3());
  const k = tamanho / Math.max(tam.x, tam.y, tam.z);
  const base = new THREE.MeshStandardMaterial({ map: atlas, color: atlas ? 0xffffff : 0xd98aa0, side: THREE.DoubleSide, roughness: 0.6 });
  const V = materialVAT(base, { posicoes: C.textura, normais: texturaDados(nrm), min: C.min, max: C.max, quadros: R.Frames, instanciado: true });
  // ajusta a geometria: centraliza no corpo, gira Z-up → Y-up e escala para o tamanho pedido (o shader soma o VAT antes)
  geo.translate(-cen.x, -cen.y, -cen.z);
  const ajuste = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
  const inst = new THREE.InstancedMesh(geo, V.material, quantidade);
  inst.frustumCulled = false;
  const fases = new Float32Array(quantidade * 2);
  const par = [];
  for (let i = 0; i < quantidade; i++) {
    fases[i * 2] = Math.random() * R.Frames; fases[i * 2 + 1] = 0.8 + Math.random() * 0.5;
    par.push({ a: Math.random() * 6.28, b: Math.random() * 6.28, c: Math.random() * 6.28, f1: 0.05 + Math.random() * 0.08, f2: 0.07 + Math.random() * 0.1, f3: 0.2 + Math.random() * 0.3,
      r: raio * (0.3 + Math.random() * 0.7), h: altura[0] + Math.random() * (altura[1] - altura[0]),
      c0: centros ? centros[i % centros.length] : centro });
  }
  geo.setAttribute("vatFase", new THREE.InstancedBufferAttribute(fases, 2));
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), p2 = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1);
  const pos = (o, t, out) => out.set(
    o.c0.x + Math.sin(o.a + t * o.f1) * o.r + Math.sin(o.c + t * o.f2 * 2.3) * o.r * 0.25,
    o.c0.y + o.h + Math.sin(o.b + t * o.f3) * 0.8,
    o.c0.z + Math.cos(o.a + t * o.f1 * 1.3) * o.r + Math.cos(o.b + t * o.f2 * 1.7) * o.r * 0.25);
  function atualizar(t) {
    V.atualizar(t);
    for (let i = 0; i < quantidade; i++) {
      const o = par[i]; pos(o, t, p); pos(o, t + 0.05, p2);
      e.set(0, Math.atan2(p2.x - p.x, p2.z - p.z), 0); q.setFromEuler(e);
      m.compose(p, q, s).multiply(ajuste); inst.setMatrixAt(i, m);
    }
    inst.instanceMatrix.needsUpdate = true;
  }
  atualizar(0);
  return { malha: inst, atualizar, escalaVAT: k };
}
