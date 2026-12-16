// Adaptador threejs-worldgen / pacote trees (AskAlice, Apache-2.0) — github.com/AskAlice/threejs-worldgen
// Só o gerador de geometria (packages/trees/src/tree.ts): colonização do espaço, tubos e cartões de folha.
// O pacote importa 'three/webgpu', mas o caminho da geometria só usa BufferGeometry; no empacotamento
// 'three/webgpu' aponta para o three 0.170 do site. A malha de madeira é uma só: partes por heurística.
import { generateTree } from '@worldgen/tree.ts';
import { species } from '@worldgen/species.ts';
import { malhaDe, montarAsset, uvParaAtlas, servir, fator, escalarAltura } from './comum.js';
import { classificarMadeira } from './classificar.js';

const DESTAQUE = ['mangrove', 'jungleEmergent', 'acacia', 'thornShrub', 'cactus', 'baobab', 'palm', 'treeFern', 'bamboo', 'oak', 'beech', 'maple', 'willow', 'pine', 'redwood', 'olive', 'agave'];
const IDS = [...DESTAQUE.filter(k => species[k]), ...Object.keys(species).filter(k => !DESTAQUE.includes(k))];

export const info = {
  id: 'worldgen', nome: 'threejs-worldgen (trees)', licenca: 'Apache-2.0', repositorio: 'https://github.com/AskAlice/threejs-worldgen',
  motor: 'three.js ≥0.186 (WebGPU); geometria compatível com 0.170', especies: IDS.map(k => ({ id: k, nome: k })),
  controles: ['seed', 'altura', 'ramos', 'tortuosidade', 'curvatura', 'angulo', 'raizesQuantidade', 'folhasDensidade', 'resolucao'],
  partes: { tronco: 'heuristica', galhos: 'heuristica', raizes: 'heuristica', folhas: 'exata' },
};

export async function gerar(especie, aj) {
  const t0 = performance.now();
  const base = species[IDS.includes(especie) ? especie : 'oak'];
  const p = { ...base };
  if (p.attractionPoints) p.attractionPoints = Math.max(20, Math.round(p.attractionPoints * fator(aj, 'ramos')));
  if (p.scaffoldBranches) p.scaffoldBranches = Math.max(1, Math.round(p.scaffoldBranches * fator(aj, 'ramos')));
  if (p.crownIrregularity != null) p.crownIrregularity = Math.min(1, p.crownIrregularity * fator(aj, 'tortuosidade'));
  if (p.scaffoldAngle != null) p.scaffoldAngle = p.scaffoldAngle * fator(aj, 'angulo');
  if (p.pendulous != null) p.pendulous = Math.max(0, Math.min(1, p.pendulous - fator(aj, 'curvatura', 0) * 0.5));
  if (p.propRoots != null) p.propRoots = Math.round(p.propRoots * fator(aj, 'raizesQuantidade'));
  if (p.leafClump != null) p.leafClump = p.leafClump * fator(aj, 'folhasDensidade');
  const seed = aj.seed ?? 734;
  const g = generateTree(p, seed, { detail: Math.min(1, Math.max(0.05, fator(aj, 'resolucao'))), height: aj.altura || undefined });
  const tGen = performance.now();
  const madeira = malhaDe(g.trunk);
  const partes = classificarMadeira(madeira, { altura: aj.altura || base.height, alturaFuste: (base.trunkHeight || 3) / (base.height || 10) });
  if (g.leaves) { partes.folhas = malhaDe(g.leaves); uvParaAtlas(partes.folhas, 'oval'); }
  if (g.fruit) partes.extras = malhaDe(g.fruit);
  if (!aj.altura) escalarAltura(partes, 0);
  return montarAsset({
    gerador: 'worldgen', especie, nome: especie, seed, lods: [partes],
    meta: { folha: 'oval', uvFolha: 'atlas-lab', algoritmo: base.kind || 'colonizacao', modoMalha: 'tubos', nota: 'Colonização do espaço com tubos e cartões; inclui manguezal com raízes de escora e emergente de selva.' },
    tempos: { crescimento: tGen - t0, malha: [performance.now() - tGen] }, info: { kind: base.kind },
  });
}

servir({ info, gerar });
