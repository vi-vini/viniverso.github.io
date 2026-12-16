// Adaptador ProcThreeTree / threejs-tree-gen (SamG-Coder, MIT) — github.com/SamG-Coder/ProcThreeTree
// Usa rules() + grow(): receita resolvida e geometrias indexadas de madeira e folhagem, sem materiais nem mapas.
// Empacotado com o three 0.187 dentro do worker (a biblioteca pede ^0.187); o laboratório só recebe arrays.
import { rules } from '@proc/rules.js';
import { grow } from '@proc/grow.js';
import { generateMaps } from '@proc/index.js';
import { malhaDe, montarAsset, servir, fator, escalarAltura } from './comum.js';
import { classificarMadeira } from './classificar.js';

const ESPECIES = [
  ['Red Mangrove', 'Mangue-vermelho (Rhizophora mangle)'], ['Black Mangrove', 'Mangue-preto (Avicennia germinans)'], ['White Mangrove', 'Mangue-branco (Laguncularia racemosa)'],
  ['Mimosa tenuiflora', 'Jurema-preta (Caatinga)'], ['Amburana cearensis', 'Umburana (Caatinga)'], ['Cariniana legalis', 'Jequitibá-rosa (Mata Atlântica)'],
  ['Golden Trumpet Tree', 'Ipê-amarelo (Handroanthus chrysotrichus)'], ['Silk Floss Tree', 'Paineira (Ceiba speciosa)'], ['Kapok', 'Sumaúma (Ceiba pentandra)'],
  ['Rainforest Liana', 'Liana de floresta tropical'], ['English Oak', 'Carvalho (controle)'],
];

export const info = {
  id: 'procthreetree', nome: 'ProcThreeTree', licenca: 'MIT', repositorio: 'https://github.com/SamG-Coder/ProcThreeTree',
  motor: 'three.js ^0.187 (WebGL2), catálogo de 1.457 plantas', especies: ESPECIES.map(([id, nome]) => ({ id, nome })),
  controles: ['seed', 'altura', 'espessura', 'ramos', 'profundidade', 'tortuosidade', 'curvatura', 'angulo', 'distribuicao', 'espessuraGalhos', 'raizesQuantidade', 'folhasDensidade', 'resolucao'],
  partes: { tronco: 'heuristica', galhos: 'heuristica', raizes: 'heuristica', folhas: 'exata' },
};

const lim = (v, a, b) => Math.min(b, Math.max(a, v));

export async function gerar(especie, aj) {
  const t0 = performance.now();
  const sp = ESPECIES.some(e => e[0] === especie) ? especie : ESPECIES[0][0];
  const seed = aj.seed ?? 734;
  const r0 = rules({ species: sp, seed, ...(aj.altura ? { height: aj.altura } : {}) });
  const ajuste = {};
  const mul = (k, f, a, b) => { if (typeof r0[k] === 'number') ajuste[k] = lim(r0[k] * f, a, b); };
  mul('radius', fator(aj, 'espessura'), 0.02, 2.5);
  mul('branches', fator(aj, 'ramos'), 1, 56);
  if (typeof r0.forks === 'number') ajuste.forks = lim(Math.round(r0.forks + fator(aj, 'profundidade', 0)), 1, 10);
  mul('trunkNoise', fator(aj, 'tortuosidade'), 0, 2);
  mul('irregularity', fator(aj, 'tortuosidade'), 0, 2);
  const c = fator(aj, 'curvatura', 0);
  if (c > 0 && typeof r0.lift === 'number') ajuste.lift = lim(r0.lift + c, 0, 1.5);
  if (c < 0 && typeof r0.droop === 'number') ajuste.droop = lim(r0.droop - c, 0, 2);
  mul('spread', fator(aj, 'angulo'), 0.05, 1.5);
  if (typeof r0.start === 'number') ajuste.start = lim(r0.start - fator(aj, 'distribuicao', 0) * 0.25, 0.02, 0.85);
  mul('tipRadius', fator(aj, 'espessuraGalhos'), 0.01, 0.5);
  mul('surfaceRoots', fator(aj, 'raizesQuantidade'), 0, 1);
  mul('density', fator(aj, 'folhasDensidade'), 0, 1.8);
  mul('curveRes', fator(aj, 'resolucao'), 0.25, 2);
  mul('ringRes', fator(aj, 'resolucao'), 0.25, 2);
  const receita = rules({ ...r0, ...ajuste });
  const tRegras = performance.now();
  const g = grow(receita);
  const tGrow = performance.now();
  const madeira = malhaDe(g.wood);
  const partes = classificarMadeira(madeira, { altura: receita.height, alturaFuste: 0.4 });
  if (g.foliage && g.foliage.attributes.position.count) {
    // folhas com a textura da própria biblioteca (atlas 2×2 de raminhos, gerado sem GPU por generateMaps):
    // as silhuetas fazem parte do que a biblioteca entrega; trocá-las pela folha única do laboratório a desfiguraria
    partes.folhas = malhaDe(g.foliage);
  }
  let texturas = null, tMapas = 0;
  if (partes.folhas) {
    const t = performance.now(), m = generateMaps(receita, 'leaf'); tMapas = performance.now() - t;
    const a = m.albedo.image;
    texturas = { folhas: { largura: a.width, altura: a.height, rgba: new Uint8Array(a.data), srgb: true, flipY: !!m.albedo.flipY } };
    for (const k in m) m[k].dispose?.();
  }
  escalarAltura(partes, aj.altura || 0);
  const asset = montarAsset({ nativas: ['folhas'],
    gerador: 'procthreetree', especie: sp, nome: ESPECIES.find(e => e[0] === sp)[1], seed, lods: [partes],
    meta: { folha: 'nativa', uvFolha: 'nativa', algoritmo: 'receita por espécie', modoMalha: 'tubos soldados', nota: 'Receitas botânicas por espécie (raízes de escora no mangue, sapopemas, lianas); madeira numa malha só.' },
    tempos: { crescimento: tRegras - t0, malha: [tGrow - tRegras], texturaFolhas: tMapas }, info: { receita: Object.fromEntries(Object.entries(receita).filter(([, v]) => typeof v !== 'object').slice(0, 60)) },
  });
  asset.texturas = texturas;
  return asset;
}

servir({ info, gerar });
