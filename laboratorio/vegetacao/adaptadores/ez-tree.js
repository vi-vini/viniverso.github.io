// Adaptador EZ-Tree (Daniel Greenheck, MIT) — github.com/dgreenheck/ez-tree
// Gera em Web Worker, sem materiais nem texturas: só o esqueleto e as malhas de galhos e folhas.
// Partes: a biblioteca guarda o tronco como o primeiro galho do esqueleto, então o tronco é separado com exatidão.
import { Tree } from '@ez/tree.js';
import { loadPreset } from '@ez/presets/index.js';
import { malhaDe, montarAsset, escalarAltura, uvParaAtlas, servir, fator } from './comum.js';

const PRESETS = ['Oak Large', 'Oak Medium', 'Ash Large', 'Ash Medium', 'Aspen Large', 'Aspen Medium', 'Pine Large', 'Pine Medium', 'Oak Small', 'Ash Small', 'Bush 1', 'Bush 2'];

export const info = {
  id: 'ez-tree', nome: 'EZ-Tree', licenca: 'MIT', repositorio: 'https://github.com/dgreenheck/ez-tree',
  motor: 'three.js (≥0.167), recursivo paramétrico', especies: PRESETS.map(p => ({ id: p, nome: p })),
  controles: ['seed', 'altura', 'espessura', 'ramos', 'profundidade', 'tortuosidade', 'curvatura', 'angulo', 'distribuicao', 'espessuraGalhos', 'folhasDensidade', 'folhasDistribuicao', 'resolucao'],
  partes: { tronco: 'exata', galhos: 'exata', folhas: 'exata' },
};

function aplicar(o, aj) {
  const b = o.branch, L = o.leaves;
  o.seed = aj.seed ?? o.seed;
  b.radius[0] *= fator(aj, 'espessura');
  for (const k of [1, 2, 3]) {
    if (b.radius[k] != null) b.radius[k] *= fator(aj, 'espessuraGalhos');
    if (b.gnarliness[k] != null) b.gnarliness[k] *= fator(aj, 'tortuosidade');
    if (b.angle[k] != null) b.angle[k] = Math.min(150, b.angle[k] * fator(aj, 'angulo'));
    if (b.start[k] != null) b.start[k] = Math.min(0.95, Math.max(0, b.start[k] + fator(aj, 'distribuicao', 0) * 0.3));
  }
  b.gnarliness[0] *= fator(aj, 'tortuosidade');
  for (const k of [0, 1, 2]) if (b.children[k] != null) b.children[k] = Math.max(1, Math.round(b.children[k] * fator(aj, 'ramos')));
  b.levels = Math.max(0, Math.min(3, b.levels + Math.round(fator(aj, 'profundidade', 0))));
  const c = fator(aj, 'curvatura', 0);
  if (c) { b.force.direction = { x: 0, y: c > 0 ? 1 : -1, z: 0 }; b.force.strength = Math.abs(b.force.strength) + Math.abs(c) * 0.03; }
  const res = fator(aj, 'resolucao');
  for (const k of [0, 1, 2, 3]) {
    if (b.sections[k] != null) b.sections[k] = Math.max(2, Math.round(b.sections[k] * res));
    if (b.segments[k] != null) b.segments[k] = Math.max(3, Math.round(b.segments[k] * Math.sqrt(res)));
  }
  L.count = Math.max(0, Math.round(L.count * fator(aj, 'folhasDensidade')));
  L.start = Math.min(0.95, Math.max(0, L.start - fator(aj, 'folhasDistribuicao', 0) * 0.3));
}

export async function gerar(especie, aj) {
  const t0 = performance.now();
  const tree = new Tree();
  tree.options.copy(loadPreset(PRESETS.includes(especie) ? especie : PRESETS[0]));
  aplicar(tree.options, aj);
  const tudo = tree.createGeometry();
  const tSkel = performance.now();
  const esq = tree.skeleton;
  // o tronco é o primeiro galho do esqueleto (nível 0); o resto são galhos
  tree.skeleton = { branches: esq.branches.slice(0, 1), leaves: [] };
  const tronco = tree.createGeometry().branches;
  tree.skeleton = { branches: esq.branches.slice(1), leaves: [] };
  const galhos = esq.branches.length > 1 ? tree.createGeometry().branches : null;
  tree.skeleton = esq;
  const corCasca = [0.42, 0.33, 0.25], corFolha = [0.2, 0.36, 0.12];
  const partes = { tronco: malhaDe(tronco, { cor: corCasca }), galhos: galhos ? malhaDe(galhos, { cor: corCasca }) : null, folhas: tudo.leaves ? malhaDe(tudo.leaves, { cor: corFolha }) : null };
  if (partes.folhas) uvParaAtlas(partes.folhas, 'oval');
  for (const k in partes) if (!partes[k]) delete partes[k];
  const escala = escalarAltura(partes, aj.altura);
  return montarAsset({
    gerador: 'ez-tree', especie, nome: especie, seed: tree.options.seed, lods: [partes],
    meta: { folha: 'oval', uvFolha: 'atlas-lab', escalaAplicada: escala, algoritmo: 'recursivo', modoMalha: 'tubos', nota: 'Galhos recursivos com seções de raio afunilado; folhas em cartões (billboard duplo ou simples).' },
    tempos: { crescimento: tSkel - t0, malha: [performance.now() - tSkel] }, info: { galhosEsqueleto: esq.branches.length, folhasEsqueleto: esq.leaves.length },
  });
}

servir({ info, gerar });
