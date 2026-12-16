// Adaptador SeedThree (SkyeShark, MIT) — github.com/SkyeShark/SeedThree
// Usa a API headless (src/api/seedthree.js: generate) que roda sem GPU. Empacotado com o three 0.184 (WebGPU/TSL)
// dentro do worker: os materiais node são criados mas descartados; só as geometrias do LOD0 viajam para o laboratório.
// A folhagem é um InstancedMesh de cartões: as instâncias são assadas numa malha só para a comparação.
import { generate, listSpecies, defaultControls } from '@seed/api/seedthree.js';
import { malhaDe, montarAsset, uvParaAtlas, servir, fator, escalarAltura, juntar } from './comum.js';
import { classificarMadeira } from './classificar.js';

let LISTA = [];
try { LISTA = listSpecies().map(s => (typeof s === 'string' ? { id: s, nome: s } : { id: s.key || s.id, nome: s.name || s.key })); } catch { LISTA = [{ id: 'whiteOak', nome: 'White Oak' }]; }

export const info = {
  id: 'seedthree', nome: 'SeedThree', licenca: 'MIT', repositorio: 'https://github.com/SkyeShark/SeedThree',
  motor: 'three.js 0.184 WebGPU/TSL; Weber–Penn e L-system dicotômico', especies: LISTA,
  controles: ['seed', 'altura', 'espessura', 'ramos', 'profundidade', 'tortuosidade', 'curvatura', 'angulo', 'folhasDensidade', 'resolucao'],
  partes: { tronco: 'heuristica', galhos: 'heuristica', raizes: 'heuristica', folhas: 'exata' },
};

const lim = (v, a, b) => Math.min(b, Math.max(a, v));

export async function gerar(especie, aj) {
  const t0 = performance.now();
  const sp = LISTA.some(s => s.id === especie) ? especie : LISTA[0].id;
  const d = defaultControls(sp) || {};
  const c = {};
  const mul = (k, f, a, b, int) => { if (typeof d[k] === 'number') { const v = lim(d[k] * f, a, b); c[k] = int ? Math.round(v) : v; } };
  if (aj.altura) c.height = aj.altura;
  mul('trunkThickness', fator(aj, 'espessura'), 0.4, 2.2);
  mul('branchDensity', fator(aj, 'ramos'), 2, 45, true);
  if (typeof d.levels === 'number') c.levels = lim(d.levels + Math.round(fator(aj, 'profundidade', 0)), 2, 4);
  mul('gnarliness', fator(aj, 'tortuosidade'), 0, 120);
  mul('branchAngle', fator(aj, 'angulo'), 15, 95);
  mul('leavesPerBranch', fator(aj, 'folhasDensidade'), 0, 30, true);
  mul('meshQuality', fator(aj, 'resolucao'), 0.3, 1);
  const cv = fator(aj, 'curvatura', 0);
  if (cv) { c.forceDirY = cv > 0 ? 1 : -1; c.forceStrength = lim(Math.abs(cv) * 0.06, 0, 0.12); }
  const seed = aj.seed ?? 734;
  const r = generate({ species: sp, seed, controls: c });
  const tGen = performance.now();
  r.group.updateMatrixWorld(true);
  // o grupo é um LOD; pega só o nível 0
  const nivel0 = r.group.levels ? r.group.levels[0].object : r.group;
  const madeiras = [], folhas = [];
  nivel0.traverse(o => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    if (o.isInstancedMesh) {
      const m = new (o.matrixWorld.constructor)();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); folhas.push(malhaDe(o.geometry, { matriz: m.elements })); }
    } else if (/foliage|leaves|leaf|accent/i.test(o.name)) folhas.push(malhaDe(o.geometry, { matriz: o.matrixWorld.elements }));
    else madeiras.push(malhaDe(o.geometry, { matriz: o.matrixWorld.elements }));
  });
  const madeira = juntar(madeiras);
  const partes = madeira ? classificarMadeira(madeira, { altura: r.stats?.summary?.heightMeters, alturaFuste: 0.35 }) : {};
  const f = juntar(folhas);
  if (f) partes.folhas = uvParaAtlas(f, 'oval');
  escalarAltura(partes, aj.altura || 0);
  return montarAsset({
    gerador: 'seedthree', especie: sp, nome: (LISTA.find(s => s.id === sp) || {}).nome || sp, seed, lods: [partes],
    meta: { folha: 'oval', uvFolha: 'atlas-lab', algoritmo: 'Weber–Penn / L-system', modoMalha: 'tubos', nota: 'Cartões de rosetas instanciados (assados aqui); LODs nativos e impostores existem na biblioteca mas não são usados na comparação.' },
    tempos: { crescimento: tGen - t0, malha: [performance.now() - tGen] }, info: { resumo: r.stats?.summary, cartoes: folhas.length },
  });
}

servir({ info, gerar });
