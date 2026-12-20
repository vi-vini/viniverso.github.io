// Ponte Viniverso: recebe a cena do Blender e monta no three.js.
// Formato das mensagens: ver cena.py no add-on.
import * as THREE from 'three';

export function decodificar(buf) {
  const dv = new DataView(buf);
  const n = dv.getUint32(0, true);
  const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const base = 4 + n;
  const arrays = {};
  for (const b of cab.buffers || []) {
    const ini = base + b.inicio;
    arrays[b.nome] = b.tipo === 'f32' ? new Float32Array(buf, ini, b.n) : new Uint32Array(buf, ini, b.n);
  }
  return { cab, arrays };
}

function geometria(arrays, prefixo = '') {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(arrays[prefixo + 'position'], 3));
  if (arrays[prefixo + 'normal']) g.setAttribute('normal', new THREE.BufferAttribute(arrays[prefixo + 'normal'], 3));
  if (arrays[prefixo + 'uv']) g.setAttribute('uv', new THREE.BufferAttribute(arrays[prefixo + 'uv'], 2));
  g.setIndex(new THREE.BufferAttribute(arrays[prefixo + 'index'], 1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

function material(info = {}) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  atualizarMaterial(m, info);
  return m;
}

function atualizarMaterial(m, info = {}) {
  const c = info.cor || [0.8, 0.8, 0.8];
  m.color.setRGB(c[0], c[1], c[2], THREE.LinearSRGBColorSpace); // cores do Blender são lineares
  m.roughness = info.rugosidade ?? 0.6;
  m.metalness = info.metal ?? 0;
  m.name = info.nome || '';
}

export class PonteCena {
  constructor(raiz) {
    this.raiz = raiz;
    raiz.rotation.x = -Math.PI / 2; // Blender: Z para cima. three.js: Y para cima.
    this.objetos = new Map();    // nome -> Mesh
    this.pais = new Map();       // nome do pai -> Map(chave -> InstancedMesh)
    this.prototipos = new Map(); // chave -> { geometria, material }
    this.info = null;
    this.aoReceberEntradas = null;
  }

  aplicar(buf) {
    const { cab, arrays } = decodificar(buf);
    switch (cab.tipo) {
      case 'ola': this.info = cab; break;
      case 'limpar': this.limpar(); break;
      case 'malha': this._malha(cab, arrays); break;
      case 'transformacao': {
        const o = this.objetos.get(cab.nome);
        if (o) o.matrix.fromArray(cab.matriz);
        break;
      }
      case 'remover': this._remover(cab.nome); break;
      case 'instancias': this._instancias(cab, arrays); break;
      case 'entradas': if (this.aoReceberEntradas) this.aoReceberEntradas(cab.objetos); break;
    }
    return cab;
  }

  _malha(cab, arrays) {
    let o = this.objetos.get(cab.nome);
    const g = geometria(arrays);
    if (o) {
      o.geometry.dispose();
      o.geometry = g;
      atualizarMaterial(o.material, cab.material);
    } else {
      o = new THREE.Mesh(g, material(cab.material));
      o.name = cab.nome;
      o.matrixAutoUpdate = false;
      this.raiz.add(o);
      this.objetos.set(cab.nome, o);
    }
    o.matrix.fromArray(cab.matriz);
  }

  _remover(nome) {
    const o = this.objetos.get(nome);
    if (!o) return;
    this.raiz.remove(o);
    o.geometry.dispose();
    o.material.dispose();
    this.objetos.delete(nome);
  }

  _instancias(cab, arrays) {
    let grupos = this.pais.get(cab.pai);
    if (!grupos) { grupos = new Map(); this.pais.set(cab.pai, grupos); }
    const vistos = new Set();
    cab.grupos.forEach((g, i) => {
      vistos.add(g.chave);
      if (g.malha) {
        const antigo = this.prototipos.get(g.chave);
        const novo = { geometria: geometria(arrays, `p${i}_`), material: antigo ? antigo.material : material(g.malha.material) };
        if (antigo) { atualizarMaterial(novo.material, g.malha.material); antigo.geometria.dispose(); }
        this.prototipos.set(g.chave, novo);
      }
      const proto = this.prototipos.get(g.chave);
      if (!proto) return;
      let im = grupos.get(g.chave);
      if (im && (im.geometry !== proto.geometria || im.instanceMatrix.count < g.quantas)) {
        this.raiz.remove(im);
        im.dispose();
        im = null;
      }
      if (!im) {
        let capacidade = 16;
        while (capacidade < g.quantas) capacidade *= 2; // folga para crescer sem recriar
        im = new THREE.InstancedMesh(proto.geometria, proto.material, capacidade);
        im.name = g.chave;
        this.raiz.add(im);
        grupos.set(g.chave, im);
      }
      im.count = g.quantas;
      im.instanceMatrix.array.set(arrays[g.matrizes]);
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingBox();
      im.computeBoundingSphere();
    });
    for (const [chave, im] of grupos) {
      if (!vistos.has(chave)) { this.raiz.remove(im); im.dispose(); grupos.delete(chave); }
    }
  }

  limpar() {
    for (const nome of [...this.objetos.keys()]) this._remover(nome);
    for (const grupos of this.pais.values()) for (const im of grupos.values()) { this.raiz.remove(im); im.dispose(); }
    this.pais.clear();
    for (const p of this.prototipos.values()) { p.geometria.dispose(); p.material.dispose(); }
    this.prototipos.clear();
  }

  // caixa que envolve tudo, em coordenadas do mundo do three.js
  caixa() {
    this.raiz.updateMatrixWorld(true);
    const total = new THREE.Box3();
    const tmp = new THREE.Box3();
    for (const o of this.objetos.values()) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      total.union(tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
    }
    for (const grupos of this.pais.values()) for (const im of grupos.values()) {
      if (im.count === 0) continue;
      im.computeBoundingBox();
      total.union(tmp.copy(im.boundingBox).applyMatrix4(im.matrixWorld));
    }
    return total;
  }

  numeros() {
    let instancias = 0, triangulos = 0;
    for (const o of this.objetos.values()) triangulos += o.geometry.index.count / 3;
    for (const grupos of this.pais.values()) for (const im of grupos.values()) {
      instancias += im.count;
      triangulos += (im.geometry.index.count / 3) * im.count;
    }
    return { objetos: this.objetos.size, instancias, triangulos };
  }
}
