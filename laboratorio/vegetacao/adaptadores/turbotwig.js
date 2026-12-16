// Adaptador TurboTwig (3merillon, MIT) — github.com/3merillon/turbotwig
// TurboTwig tem renderizador WebGL2 próprio (não usa three.js); aqui entra só o núcleo de geração em TypeScript:
// L-system → tartaruga → esqueleto → raízes → tubos (TubeMeshBuilder) → folhas (LeafPlacer). Sem relaxamento nem
// solda CSG (manifold-3d): essas etapas rodam no worker próprio da biblioteca e ficaram fora desta comparação.
// Partes exatas: cada segmento traz depth e isRoot.
import { TreeGenerator } from '@turbo/core/generation/TreeGenerator.ts';
import { presets, presetNames, getPreset } from '@turbo/presets/presetRegistry.ts';
import { montarAsset, uvParaAtlas, servir, fator, escalarAltura, subMalha } from './comum.js';

// valores iniciais do app (src/app.ts) — os presets sobrescrevem o que definem
const BASE = {
  seed: 12345, iterations: 4, angle: 25, subBranchAngle: 35, angleVariance: 5, lengthScale: 0.72, radiusScale: 0.65, initialRadius: 0.5, initialLength: 2.5,
  tropismStrength: 0.05, flattenBias: 0, branchWeight: 0, phototropism: 0, kinkAngle: 0, kinkVariance: 0, kinkRestore: 1.5, whorlTaper: 1, whorlMaxBranches: 5, whorlBranchReduction: 0.4,
  branchJitter: 0, branchMinPoints: 0, collisionAvoidance: false, relaxIterations: 0, relaxStrength: 0, relaxRadius: 0,
  radialSegments: 10, radialSegmentsDepthStep: 1, lengthSubdivision: 3, barkNoiseAmount: 0.15, barkNoiseFreq: 3, barkNoiseOctaves: 2, barkTwist: 0.3, barkTwistNoise: 0.3, barkTwistNoiseFreq: 2, barkUvTwist: 1,
  taperAmount: 0.7, taperPower: 1, trunkTaperEnabled: false, trunkTaperAmount: 0.7, trunkTaperPower: 1, contactFlare: 0, contactFlareLength: 0.15, tipRadius: 0,
  smartFitEnabled: true, capBranchTips: true, capRootTips: true, capTrunkBottom: true, weldEnabled: false, weldBlendRings: 3, weldSurfaceOffset: 0, weldMinRadiusRatio: 0.2,
  rootCount: 5, rootLength: 0.2, trunkExtension: 1.5, rootRadiusFraction: 0.55, rootPitchAngle: 10, rootFlare: 1.4, rootFlareHeight: 3, rootGravity: 1, rootHeight: 0.25, rootSurfaceOffset: -1,
  rootTaperAmount: 0.95, rootTaperPower: 1, rootKinkAngle: 5, rootPullDownRadius: 0, rootPullDownStrength: 0.8, subRootLevels: 1, subRootCount: 2, subRootScale: 1,
  showLeaves: true, leafDensity: 4, leafSize: 0.5, leafMinDepth: 2, clusterMode: true, clusterSize: 2.8, tipLeaves: true, tipLeafMinDepth: 0, leafDroop: 0, leafSpread: 0,
  leafHorizontality: 0, leafHorizontalityNoise: 0, leafVerticality: 0, leafVerticalityNoise: 0, leafWorldUp: 0, leafOrientationMode: 'branch', barkTileU: 3, barkTileV: 3,
};

function paramsDoPreset(p) { // espelha App.loadPreset
  const q = { ...BASE }, t = p.turtle, l = p.lsystem, m = p.mesh || {}, f = p.leaves || {}, r = p.roots;
  Object.assign(q, {
    iterations: l.iterations, angle: t.angle, subBranchAngle: l.defaultSubAngle ?? t.angle, angleVariance: t.angleVariance, lengthScale: t.lengthScale, radiusScale: t.radiusScale,
    initialRadius: t.initialRadius, initialLength: t.initialLength, tropismStrength: t.tropismStrength, flattenBias: t.flattenBias ?? 0, branchWeight: t.branchWeight ?? 0, phototropism: t.phototropism ?? 0,
    kinkAngle: t.kinkAngle ?? 0, kinkVariance: t.kinkVariance ?? 0, kinkRestore: t.kinkRestore ?? 1.5, whorlTaper: l.whorlTaper ?? 1, whorlMaxBranches: l.whorlMaxBranches ?? 5, whorlBranchReduction: l.whorlBranchReduction ?? 0.4,
    radialSegments: m.radialSegments ?? 8, radialSegmentsDepthStep: m.radialSegmentsDepthStep ?? 1, lengthSubdivision: m.lengthSegmentsPerUnit ?? 3, barkNoiseAmount: m.noiseAmplitude ?? 0.15,
    barkNoiseFreq: m.noiseFrequency ?? 3, barkNoiseOctaves: m.noiseOctaves ?? 2, barkTwist: m.twistRate ?? 0.3, barkTwistNoise: m.twistNoise ?? 0.3, barkTwistNoiseFreq: m.twistNoiseFreq ?? 2, barkUvTwist: m.uvTwist ?? 1,
    taperAmount: m.taperAmount ?? 0.7, taperPower: m.taperPower ?? 1, trunkTaperEnabled: m.trunkTaperAmount !== undefined, trunkTaperAmount: m.trunkTaperAmount ?? m.taperAmount ?? 0.7, trunkTaperPower: m.trunkTaperPower ?? m.taperPower ?? 1,
    contactFlare: m.contactFlare ?? 0, contactFlareLength: m.contactFlareLength ?? 0.15, tipRadius: m.tipRadius ?? 0,
    leafDensity: f.density ?? 4, leafSize: f.size ?? 0.5, leafMinDepth: f.minDepth ?? 2, clusterMode: f.clusterMode ?? true, clusterSize: f.clusterSize ?? 2.5, tipLeaves: f.tipLeaves ?? true,
    tipLeafMinDepth: f.tipLeafMinDepth ?? 0, leafDroop: f.leafDroop ?? 0, leafSpread: f.leafSpread ?? 0, leafHorizontality: f.leafHorizontality ?? 0, leafHorizontalityNoise: f.leafHorizontalityNoise ?? 0,
    leafVerticality: f.leafVerticality ?? 0, leafVerticalityNoise: f.leafVerticalityNoise ?? 0, leafWorldUp: f.leafWorldUp ?? 0, leafOrientationMode: f.leafOrientationMode ?? 'branch',
  });
  if (r) for (const k of Object.keys(r)) if (r[k] !== undefined) q[k] = r[k];
  return q;
}

export const info = {
  id: 'turbotwig', nome: 'TurboTwig', licenca: 'MIT', repositorio: 'https://github.com/3merillon/turbotwig',
  motor: 'TypeScript + WebGL2 próprio (sem three.js); L-system com tartaruga', especies: presetNames.map(k => ({ id: k, nome: k })),
  controles: ['seed', 'altura', 'espessura', 'ramos', 'profundidade', 'tortuosidade', 'curvatura', 'angulo', 'espessuraGalhos', 'raizesQuantidade', 'raizesComprimento', 'folhasDensidade', 'folhasDistribuicao', 'resolucao'],
  partes: { tronco: 'exata', galhos: 'exata', raizes: 'exata', folhas: 'exata' },
};

const lim = (v, a, b) => Math.min(b, Math.max(a, v));

export async function gerar(especie, aj) {
  const t0 = performance.now();
  const nome = presets[especie] ? especie : presetNames[0];
  const preset = getPreset(nome);
  const p = paramsDoPreset(preset);
  p.seed = aj.seed ?? 734;
  p.initialRadius *= fator(aj, 'espessura');
  p.whorlMaxBranches = lim(Math.round(p.whorlMaxBranches * fator(aj, 'ramos')), 1, 12);
  p.subBranchAngle *= fator(aj, 'angulo'); p.angle *= fator(aj, 'angulo');
  p.iterations = lim(p.iterations + Math.round(fator(aj, 'profundidade', 0)), 1, 7);
  p.kinkAngle = (p.kinkAngle || 4) * fator(aj, 'tortuosidade'); p.angleVariance *= fator(aj, 'tortuosidade');
  const c = fator(aj, 'curvatura', 0);
  if (c > 0) p.phototropism = (p.phototropism || 0) + c * 0.3; else p.tropismStrength = (p.tropismStrength || 0) - c * 0.25;
  p.radiusScale = lim(p.radiusScale * Math.pow(fator(aj, 'espessuraGalhos'), 0.5), 0.3, 0.95);
  p.rootCount = Math.round(p.rootCount * fator(aj, 'raizesQuantidade')); p.rootLength *= fator(aj, 'raizesComprimento');
  p.leafDensity *= fator(aj, 'folhasDensidade');
  p.leafMinDepth = lim(Math.round(p.leafMinDepth - fator(aj, 'folhasDistribuicao', 0) * 2), 0, 6);
  p.radialSegments = lim(Math.round(p.radialSegments * fator(aj, 'resolucao')), 3, 32);
  p.lengthSubdivision = Math.max(0.5, p.lengthSubdivision * fator(aj, 'resolucao'));
  const gen = new TreeGenerator();
  gen.setPresetBase(preset);
  const r = gen.generate(preset, p);
  const tGen = performance.now();
  const b = r.barkMesh, nv = b.positions.length / 3;
  const casca = { position: Float32Array.from(b.positions), normal: Float32Array.from(b.normals), uv: Float32Array.from(b.uvs), color: new Float32Array(nv * 3).fill(1), index: Uint32Array.from(b.indices) };
  for (let i = 0; i < nv; i++) { casca.color[i * 3] = 0.5; casca.color[i * 3 + 1] = 0.4; casca.color[i * 3 + 2] = 0.31; }
  const grupos = { tronco: [], galhos: [], raizes: [] };
  if (b.segmentInfos && b.segmentInfos.length) {
    const marcado = new Uint8Array(casca.index.length / 3);
    for (const s of b.segmentInfos) {
      const k = s.segment.isRoot ? 'raizes' : s.segment.depth === 0 ? 'tronco' : 'galhos';
      for (let t = s.indexStart / 3; t < (s.indexStart + s.indexCount) / 3; t++) { grupos[k].push(t); marcado[t] = 1; }
    }
    for (let t = 0; t < marcado.length; t++) if (!marcado[t]) grupos.galhos.push(t); // tampas e costuras
  } else grupos.galhos = Array.from({ length: casca.index.length / 3 }, (_, i) => i);
  const partes = {};
  for (const k in grupos) if (grupos[k].length) partes[k] = subMalha(casca, grupos[k]);
  if (r.leafMesh && r.leafMesh.indices.length) {
    const L = r.leafMesh, n = L.positions.length / 3;
    const f = { position: Float32Array.from(L.positions), normal: Float32Array.from(L.normals), uv: Float32Array.from(L.uvs), color: new Float32Array(n * 3), index: Uint32Array.from(L.indices) };
    for (let i = 0; i < n; i++) { f.color[i * 3] = 0.22; f.color[i * 3 + 1] = 0.38; f.color[i * 3 + 2] = 0.13; }
    partes.folhas = uvParaAtlas(f, 'oval');
  }
  escalarAltura(partes, aj.altura || 0);
  return montarAsset({
    gerador: 'turbotwig', especie: nome, nome, seed: p.seed, lods: [partes],
    meta: { folha: 'oval', uvFolha: 'atlas-lab', algoritmo: 'L-system', modoMalha: 'tubos (sem solda CSG)', nota: 'Sem as etapas de relaxamento e solda por CSG (manifold-3d) do pipeline assíncrono da biblioteca.' },
    tempos: { crescimento: tGen - t0, malha: [0] }, info: { segmentos: r.skeleton.segments.length, alturaArvore: r.treeHeight },
  });
}

servir({ info, gerar });
