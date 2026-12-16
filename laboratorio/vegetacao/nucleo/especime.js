// Do formato comum para objetos do three: um grupo por LOD, uma malha por parte, materiais compartilhados.
// Também: LODs genéricos (meshoptimizer) para quem não tem LOD estrutural, meshlets para inspeção e o esqueleto.
import * as THREE from 'three';
import { folhaNativa } from './materiais.js';
import { MeshoptSimplifier } from '../vendor/meshoptimizer/meshopt_simplifier.js';
import { MeshoptClusterizer } from '../vendor/meshoptimizer/meshopt_clusterizer.js';

export const PARTES = ['tronco', 'galhos', 'raizes', 'cipos', 'extras', 'folhas'];
export const ROTULO = { tronco: 'Tronco', galhos: 'Galhos', raizes: 'Raízes', cipos: 'Cipós', extras: 'Frutos', folhas: 'Folhas' };

export function geometriaDe(m) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(m.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(m.normal, 3));
  if (m.uv) g.setAttribute('uv', new THREE.BufferAttribute(m.uv, 2));
  if (m.color) g.setAttribute('color', new THREE.BufferAttribute(m.color, 3));
  g.setIndex(new THREE.BufferAttribute(m.index, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

/** Bytes de GPU estimados de uma geometria (atributos + índice). */
export function bytesGeo(g) {
  let b = g.index ? g.index.array.byteLength : 0;
  for (const k in g.attributes) b += g.attributes[k].array.byteLength;
  return b;
}

/** Monta os grupos de cada LOD. `lods` = asset.lods (já com os genéricos acrescentados, se for o caso). */
export function montar(asset, materiais) {
  const nativa = asset.texturas?.folhas ? folhaNativa(materiais, asset.texturas.folhas) : null;
  const niveis = asset.lods.map((L, i) => {
    const grupo = new THREE.Group(); grupo.name = `LOD${i}`;
    const geos = {};
    for (const k of PARTES) {
      if (!L.partes[k]) continue;
      const g = geometriaDe(L.partes[k]);
      const m = new THREE.Mesh(g, k === 'folhas' && nativa ? nativa : materiais[k] || materiais.galhos);
      m.name = `${asset.gerador}_${k}_LOD${i}`; m.castShadow = true; m.receiveShadow = true; m.userData.parte = k;
      grupo.add(m); geos[k] = g;
    }
    return { grupo, geos, materialProprio: i === 0 ? nativa : null, triangulos: L.triangulos, vertices: L.vertices, origem: L.origem || (i === 0 ? 'gerador' : asset.gerador === 'viniverso' ? 'estrutural' : 'meshopt') };
  });
  return niveis;
}

export function liberar(niveis) { for (const n of niveis || []) { for (const g of Object.values(n.geos)) g.dispose(); n.materialProprio?.liberar(); } }

// ------------------------------------------------------------------------------------------------------------
// LOD genérico: madeira por simplificação (meshoptimizer, com poda de pedaços pequenos); folhas por decimação de
// cartões (mantém 1 de cada k e aumenta os que ficam, preservando a área da copa).
// ------------------------------------------------------------------------------------------------------------
export const pronto = Promise.all([MeshoptSimplifier.ready, MeshoptClusterizer.ready]);

function simplificarMadeira(m, razao) {
  const alvo = Math.max(3, Math.floor((m.index.length * razao) / 3) * 3);
  const [idx, erro] = MeshoptSimplifier.simplify(m.index, m.position, 3, alvo, 0.05, ['Prune']);
  return { malha: { ...m, index: idx }, erro: erro * MeshoptSimplifier.getScale(m.position, 3) };
}

function componentesCartoes(m) {
  const n = m.position.length / 3, pai = new Int32Array(n);
  for (let i = 0; i < n; i++) pai[i] = i;
  const r = i => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  for (let t = 0; t < m.index.length; t += 3) { const a = r(m.index[t]); pai[r(m.index[t + 1])] = a; pai[r(m.index[t + 2])] = a; }
  const grupos = new Map();
  for (let t = 0; t < m.index.length / 3; t++) { const c = r(m.index[t * 3]); let g = grupos.get(c); if (!g) grupos.set(c, g = []); g.push(t); }
  return [...grupos.values()];
}

function decimarFolhas(m, manter, escala) {
  const comps = componentesCartoes(m), passo = Math.max(1, Math.round(1 / manter));
  const pos = new Float32Array(m.position), usados = [];
  comps.forEach((tris, i) => {
    if (i % passo) return;
    const vs = new Set(); for (const t of tris) for (let k = 0; k < 3; k++) vs.add(m.index[t * 3 + k]);
    let cx = 0, cy = 0, cz = 0; for (const v of vs) { cx += pos[v * 3]; cy += pos[v * 3 + 1]; cz += pos[v * 3 + 2]; }
    cx /= vs.size; cy /= vs.size; cz /= vs.size;
    for (const v of vs) { pos[v * 3] = cx + (pos[v * 3] - cx) * escala; pos[v * 3 + 1] = cy + (pos[v * 3 + 1] - cy) * escala; pos[v * 3 + 2] = cz + (pos[v * 3 + 2] - cz) * escala; }
    usados.push(...tris);
  });
  const idx = new Uint32Array(usados.length * 3);
  usados.forEach((t, i) => { idx[i * 3] = m.index[t * 3]; idx[i * 3 + 1] = m.index[t * 3 + 1]; idx[i * 3 + 2] = m.index[t * 3 + 2]; });
  return { ...m, position: pos, index: idx };
}

/** Acrescenta LOD1 e LOD2 genéricos a um asset que só tem LOD0. Mede o tempo e o erro estimado do simplificador. */
export async function lodsGenericos(asset, razoes = [0.3, 0.08]) {
  await pronto;
  const t0 = performance.now();
  const base = asset.lods[0], extras = [];
  for (const r of razoes) {
    const partes = {}, erros = {};
    for (const k in base.partes) {
      const m = base.partes[k];
      if (k === 'folhas') { const manter = Math.max(0.06, r * 1.35); partes[k] = decimarFolhas(m, manter, 1 / Math.sqrt(manter)); }
      else { const s = simplificarMadeira(m, r); partes[k] = s.malha; erros[k] = s.erro; }
    }
    let tri = 0, ver = 0; for (const k in partes) { tri += partes[k].index.length / 3; ver += partes[k].position.length / 3; }
    extras.push({ partes, triangulos: tri, vertices: ver, origem: 'meshopt', erros });
  }
  asset.lods = [base, ...extras];
  asset.tempos = { ...(asset.tempos || {}), lodGenerico: performance.now() - t0 };
  return asset;
}

// ------------------------------------------------------------------------------------------------------------
// Meshlets: o mesmo agrupamento de 64 triângulos usado pelo MeshletDrawingPipeline (three 0.187) e pelo protótipo
// WebGL2 do estudo-nanite. Aqui serve para inspecionar e contar; cada meshlet recebe uma cor.
// ------------------------------------------------------------------------------------------------------------
export async function meshlets(m) {
  await pronto;
  const b = MeshoptClusterizer.buildMeshlets(m.index, m.position, 3, 64, 64, 0.25);
  const n = b.meshletCount, cores = new Float32Array((m.index.length) * 3), pos = new Float32Array(m.index.length * 3);
  let w = 0;
  const cor = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const vo = b.meshlets[i * 4], to = b.meshlets[i * 4 + 1], tc = b.meshlets[i * 4 + 3];
    cor.setHSL((i * 0.618034) % 1, 0.65, 0.55);
    for (let t = 0; t < tc * 3; t++) {
      const v = b.vertices[vo + b.triangles[to + t]];
      pos[w * 3] = m.position[v * 3]; pos[w * 3 + 1] = m.position[v * 3 + 1]; pos[w * 3 + 2] = m.position[v * 3 + 2];
      cores[w * 3] = cor.r; cores[w * 3 + 1] = cor.g; cores[w * 3 + 2] = cor.b; w++;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, w * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(cores.subarray(0, w * 3), 3));
  g.computeVertexNormals();
  return { geometria: g, quantidade: n, triMedios: (m.index.length / 3) / Math.max(1, n) };
}

/** Linhas do esqueleto (só o gerador autoral entrega o grafo). Cor por tipo de nó. */
export function linhasEsqueleto(esq) {
  if (!esq) return null;
  const n = esq.raio.length, pos = [], cor = [];
  const CORES = [[0.95, 0.75, 0.3], [0.4, 0.85, 0.4], [0.85, 0.45, 0.3], [0.95, 0.4, 0.7], [0.35, 0.7, 0.95]];
  for (let i = 0; i < n; i++) {
    const p = esq.pai[i]; if (p < 0) continue;
    pos.push(esq.posicao[p * 3], esq.posicao[p * 3 + 1], esq.posicao[p * 3 + 2], esq.posicao[i * 3], esq.posicao[i * 3 + 1], esq.posicao[i * 3 + 2]);
    const c = CORES[esq.tipo[i]] || [1, 1, 1]; cor.push(...c, ...c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, transparent: true, opacity: 0.9 }));
  l.renderOrder = 10; l.name = 'esqueleto';
  return l;
}
