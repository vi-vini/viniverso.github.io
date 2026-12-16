// Adaptador Fantasy Trees (petershk, MIT) — github.com/petershk/fantasy-trees
// Usa só os módulos de geração (gen/*): esqueleto por espécie, casca em tubos, base fundida por SDF + Marching Cubes,
// fios (estranguladoras, cordas) e folhagem em tufos. Partes exatas: a biblioteca marca isRoot e a profundidade de cada galho.
import { SPECIES } from '@fantasy/species/index.js';
import { generateTree } from '@fantasy/gen/skeleton.js';
import { buildBarkGeometry } from '@fantasy/gen/skin.js';
import { sdfRegion, buildBaseSDF } from '@fantasy/gen/skin-sdf.js';
import { buildFoliageGeometry } from '@fantasy/gen/foliage.js';
import { buildStrandGeometry } from '@fantasy/gen/strands.js';
import { malhaDe, montarAsset, escalarAltura, uvParaAtlas, servir, fator } from './comum.js';

const IDS = Object.keys(SPECIES).filter(k => !['stump', 'log'].includes(k));

export const info = {
  id: 'fantasy', nome: 'Fantasy Trees', licenca: 'MIT', repositorio: 'https://github.com/petershk/fantasy-trees',
  motor: 'three.js 0.170, esqueleto por regras + SDF/Marching Cubes na base', especies: IDS.map(k => ({ id: k, nome: SPECIES[k].name })),
  controles: ['seed', 'altura', 'tortuosidade', 'curvatura', 'angulo', 'folhasDensidade', 'resolucao'],
  partes: { tronco: 'exata', galhos: 'exata', raizes: 'exata', cipos: 'exata', folhas: 'exata' },
};

export async function gerar(especie, aj) {
  const t0 = performance.now();
  const sp0 = SPECIES[IDS.includes(especie) ? especie : IDS[0]];
  const res = fator(aj, 'resolucao');
  const sp = { ...sp0, sdf: sp0.sdf ? { ...sp0.sdf, resolution: Math.max(24, Math.round(sp0.sdf.resolution * res)) } : sp0.sdf, bark: { ...sp0.bark } };
  const ov = {
    gnarl: fator(aj, 'tortuosidade'), spread: fator(aj, 'angulo'),
    gravityScale: Math.max(0, 1 - fator(aj, 'curvatura', 0) * 1.5), leafDensity: fator(aj, 'folhasDensidade'),
  };
  const seed = aj.seed ?? 734;
  const tree = generateTree(sp, seed, ov);
  const tSkel = performance.now();
  const trunkR = tree.branches.length ? tree.branches[0].radius0 : 1;
  sp.bark.tileLength = sp.bark.tileLength ?? Math.max(0.5, trunkR * 2.5); // fixa a escala de UV nos subconjuntos
  const reg = sdfRegion(tree, sp);
  const sub = f => ({ ...tree, branches: tree.branches.filter(f) });
  const casca = [0.55, 0.47, 0.38];
  const partes = {
    tronco: malhaDe(buildBarkGeometry(sub(b => !b.isRoot && (b.depth ?? 0) === 0), sp, ov, reg), { cor: casca }),
    galhos: malhaDe(buildBarkGeometry(sub(b => !b.isRoot && (b.depth ?? 0) > 0), sp, ov, reg), { cor: casca }),
    raizes: malhaDe(buildBarkGeometry(sub(b => b.isRoot), sp, ov, reg), { cor: casca }),
  };
  const tTubos = performance.now();
  let sdfTri = 0;
  if (reg) {
    const base = buildBaseSDF(tree, sp, reg, ov);
    if (base) { const m = malhaDe(base, { cor: casca }); sdfTri = m.index.length / 3; partes.tronco = partes.tronco ? juntarDois(partes.tronco, m) : m; }
  }
  const tSdf = performance.now();
  if (sp.strands) { const s = buildStrandGeometry(tree, sp, ov); if (s) partes.cipos = malhaDe(s, { cor: casca }); }
  const fol = buildFoliageGeometry(tree, sp, ov);
  if (fol) { partes.folhas = malhaDe(fol, { cor: [0.75, 0.85, 0.65] }); uvParaAtlas(partes.folhas, 'oval'); }
  for (const k in partes) if (!partes[k] || !partes[k].index.length) delete partes[k];
  const escala = escalarAltura(partes, aj.altura);
  return montarAsset({
    gerador: 'fantasy', especie, nome: sp0.name, seed, lods: [partes],
    meta: { folha: 'oval', uvFolha: 'atlas-lab', escalaAplicada: escala, algoritmo: 'regras por espécie', modoMalha: reg ? 'hibrido' : 'tubos', nota: 'Base fundida por SDF (Marching Cubes) quando a espécie pede; tubos acima.' },
    tempos: { crescimento: tSkel - t0, malha: [performance.now() - tSkel], sdf: tSdf - tTubos },
    info: { galhos: tree.branches.length, trisSDF: sdfTri },
  });
}

function juntarDois(a, b) {
  const nv = a.position.length / 3;
  const c = (x, y, T) => { const o = new T(x.length + y.length); o.set(x); o.set(y, x.length); return o; };
  const idx = new Uint32Array(a.index.length + b.index.length);
  idx.set(a.index); for (let i = 0; i < b.index.length; i++) idx[a.index.length + i] = b.index[i] + nv;
  return { position: c(a.position, b.position, Float32Array), normal: c(a.normal, b.normal, Float32Array), uv: c(a.uv, b.uv, Float32Array), color: c(a.color, b.color, Float32Array), index: idx };
}

servir({ info, gerar });
