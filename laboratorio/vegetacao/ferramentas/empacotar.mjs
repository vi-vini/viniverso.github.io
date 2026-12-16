// Empacota cada adaptador com a sua biblioteca num único módulo de Web Worker (vendor/<id>.worker.js) e copia as
// licenças. O site não tem etapa de build; isto só roda quando um adaptador muda.
//
//   node laboratorio/vegetacao/ferramentas/empacotar.mjs <pasta-dos-clones> <node_modules-com-three-170-184-187-e-esbuild>
//
// A pasta dos clones deve ter: ez-tree, fantasy-trees, threejs-worldgen, ProcThreeTree, SeedThree, turbotwig
// (git clone --depth 1 de cada repositório). O node_modules precisa de: esbuild, three@0.170.0,
// three184 (npm:three@0.184.0), three187 (npm:three@0.187.0), simplex-noise, lil-gui.
import { execSync } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const lab = resolve(aqui, '..');
const clones = resolve(process.argv[2] || '/tmp/up');
const nm = resolve(process.argv[3] || '/home/claude/build/node_modules');
const vendor = join(lab, 'vendor');
const { build } = await import(join(nm, 'esbuild', 'lib', 'main.js'));
mkdirSync(join(vendor, 'licencas'), { recursive: true });

const vazio = Object.fromEntries(['.png', '.jpg', '.jpeg', '.webp', '.ktx2', '.css', '.hdr', '.exr', '.glb', '.wasm', '.svg'].map(e => [e, 'empty']));
const ALVOS = [
  { id: 'ez-tree', repo: 'ez-tree', licenca: 'LICENSE', alias: { '@ez': join(clones, 'ez-tree/src/lib') } },
  { id: 'fantasy', repo: 'fantasy-trees', licenca: 'LICENSE', alias: { '@fantasy': join(clones, 'fantasy-trees/src'), 'simplex-noise': join(nm, 'simplex-noise') } },
  { id: 'worldgen', repo: 'threejs-worldgen', licenca: 'LICENSE', alias: { '@worldgen': join(clones, 'threejs-worldgen/packages/trees/src'), 'three/webgpu': 'three', 'three/tsl': 'three', 'threejs-scatter': join(clones, 'threejs-worldgen/packages/scatter/src/random.ts') } },
  { id: 'procthreetree', repo: 'ProcThreeTree', licenca: 'LICENSE', alias: { '@proc': join(clones, 'ProcThreeTree/src'), three: 'three187' } },
  { id: 'seedthree', repo: 'SeedThree', licenca: 'LICENSE', alias: { '@seed': join(clones, 'SeedThree/src'), three: 'three184', 'lil-gui': join(nm, 'lil-gui') } },
  { id: 'turbotwig', repo: 'turbotwig', licenca: 'LICENSE', alias: { '@turbo': join(clones, 'turbotwig/src'), 'manifold-3d': join(aqui, 'vazio.js') } },
];
writeFileSync(join(aqui, 'vazio.js'), 'export default function () { throw new Error("manifold-3d fora do pacote"); }\n');

const so = process.argv[4] ? process.argv[4].split(',') : null;
const relatorio = [];
for (const a of ALVOS) {
  if (so && !so.includes(a.id)) continue;
  const commit = execSync('git log -1 --format=%H%x20%cI', { cwd: join(clones, a.repo) }).toString().trim();
  const saida = join(vendor, `${a.id}.worker.js`);
  const t0 = Date.now();
  try {
    await build({
      entryPoints: [join(lab, 'adaptadores', `${a.id}.js`)], bundle: true, format: 'esm', platform: 'browser', target: 'es2022',
      outfile: saida, minify: true, legalComments: 'inline', alias: a.alias, loader: vazio, nodePaths: [nm], logLevel: 'error',
      define: { 'process.env.NODE_ENV': '"production"' },
      banner: { js: `// ${a.id}.worker.js — adaptador do laboratório Viniverso + ${a.repo} (${commit}).\n// Licença da biblioteca em vendor/licencas/${a.id}.LICENSE.txt. Gerado por ferramentas/empacotar.mjs; não editar à mão.` },
    });
    copyFileSync(join(clones, a.repo, a.licenca), join(vendor, 'licencas', `${a.id}.LICENSE.txt`));
    relatorio.push({ id: a.id, repo: a.repo, commit, bytes: statSync(saida).size, ms: Date.now() - t0 });
    console.log('ok', a.id, (statSync(saida).size / 1024).toFixed(0) + ' KiB', Date.now() - t0 + ' ms');
  } catch (e) { console.log('ERRO', a.id, e.message.split('\n').slice(0, 6).join(' | ')); }
}
if (existsSync(join(vendor, 'pacotes.json')) && so) {
  const velho = JSON.parse(execSync(`cat ${join(vendor, 'pacotes.json')}`).toString());
  for (const v of velho) if (!relatorio.find(r => r.id === v.id)) relatorio.push(v);
}
writeFileSync(join(vendor, 'pacotes.json'), JSON.stringify(relatorio, null, 2));
