// Mede a geração (CPU) de cada gerador fora do navegador: os mesmos módulos de worker, rodando no Node com um
// `self` simulado. Para cada cenário, gera a espécie equivalente de cada gerador com várias seeds e registra
// mediana e p95 do tempo, triângulos, vértices e bytes do asset. Saída: resultados/geracao.json.
//
//   node laboratorio/vegetacao/ferramentas/medir-geracao.mjs [seeds=5]
import { writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import os from 'node:os';

const lab = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SEEDS = +(process.argv[2] || 5);
globalThis.Worker ??= class {}; // geradores.js só cria workers quando pedido
const { CENARIOS } = await import(pathToFileURL(join(lab, 'nucleo/geradores.js')).href);
const ARQ = { viniverso: 'gerador/worker.js', procthreetree: 'vendor/procthreetree.worker.js', worldgen: 'vendor/worldgen.worker.js', fantasy: 'vendor/fantasy.worker.js', 'ez-tree': 'vendor/ez-tree.worker.js', seedthree: 'vendor/seedthree.worker.js', turbotwig: 'vendor/turbotwig.worker.js' };

// cada worker define self.onmessage ao ser importado; guardamos um por gerador
const servidores = {};
let resposta;
globalThis.self = { postMessage: m => resposta(m) };
for (const [id, arq] of Object.entries(ARQ)) {
  const t0 = performance.now();
  await import(pathToFileURL(join(lab, arq)).href);
  servidores[id] = { onmessage: self.onmessage, carga: performance.now() - t0, bytes: statSync(join(lab, arq)).size };
}
const pedir = (id, msg) => new Promise(r => { resposta = r; servidores[id].onmessage({ data: msg }); });
const pct = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * (b.length - 1) + 0.5))]; };

const linhas = [];
for (const [cid, cen] of Object.entries(CENARIOS)) {
  for (const [gid, esp] of Object.entries(cen.escolhas)) {
    if (!esp) continue;
    const tempos = [], tris = [], verts = [], bytes = [];
    let erro = null;
    for (let s = 0; s < SEEDS; s++) {
      const t0 = performance.now();
      const r = await pedir(gid, { id: 1, tipo: 'gerar', especie: esp, ajustes: { seed: 1000 + s * 7919, altura: cen.altura }, opcoes: { lods: true } });
      const dt = performance.now() - t0;
      if (!r.ok) { erro = r.erro.split('\n')[0]; break; }
      const L = r.asset.lods[0];
      let b = 0; for (const lod of r.asset.lods) for (const k in lod.partes) for (const a of Object.values(lod.partes[k])) b += a.byteLength || 0;
      tempos.push(dt); tris.push(L.triangulos); verts.push(L.vertices); bytes.push(b);
    }
    const l = { cenario: cid, gerador: gid, especie: esp, altura: cen.altura, seeds: tempos.length, erro };
    if (tempos.length) Object.assign(l, { msMediana: pct(tempos, 0.5), msP95: pct(tempos, 0.95), msMin: Math.min(...tempos), triMediana: pct(tris, 0.5), vertMediana: pct(verts, 0.5), MBMediana: pct(bytes, 0.5) / 1048576 });
    linhas.push(l);
    console.log(cid.padEnd(15), gid.padEnd(14), String(esp).padEnd(20), erro ? 'ERRO ' + erro : `${l.msMediana.toFixed(0)} ms (p95 ${l.msP95.toFixed(0)}) · ${l.triMediana} tri · ${l.MBMediana.toFixed(2)} MB`);
  }
}
const ambiente = { node: process.version, cpu: os.cpus()[0]?.model, nucleos: os.cpus().length, memGB: +(os.totalmem() / 2 ** 30).toFixed(1), plataforma: `${os.platform()} ${os.release()}`, data: new Date().toString(), seeds: SEEDS };
const cargas = Object.fromEntries(Object.entries(servidores).map(([k, v]) => [k, { msImport: v.carga, bytes: v.bytes }]));
mkdirSync(join(lab, 'resultados'), { recursive: true });
writeFileSync(join(lab, 'resultados/geracao.json'), JSON.stringify({ ambiente, cargas, linhas }, null, 2));
console.log(JSON.stringify({ ambiente, cargas }, null, 1));
process.exit(0);
