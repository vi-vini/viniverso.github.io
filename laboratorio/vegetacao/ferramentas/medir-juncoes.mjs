// Mede a continuidade das junções da madeira (tronco + galhos + raízes + cipós, LOD0) de cada gerador, fora do
// navegador, com os mesmos workers do laboratório. Depois de soldar vértices coincidentes (tolerância relativa à
// altura), conta:
//   componentes   peças desconectadas da madeira (1 = malha contínua; muitas = tubos que só se interpenetram)
//   bordas        arestas usadas por um só triângulo (pontas abertas, emendas com fresta)
//   naoVariedade  arestas usadas por 3 ou mais triângulos (dobras e auto-interseções soldadas)
//   maiorFracao   fração dos triângulos que está na maior peça
// É uma medida topológica: tubos que se cruzam podem parecer contínuos na tela e ainda assim contar como várias
// peças. O que ela diz é se a malha serve para fusão, remalhamento, impressão 3D ou recorte por meshlets sem frestas.
//
//   node laboratorio/vegetacao/ferramentas/medir-juncoes.mjs   → resultados/juncoes.json
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const lab = resolve(dirname(fileURLToPath(import.meta.url)), '..');
globalThis.Worker ??= class {};
const { CENARIOS } = await import(pathToFileURL(join(lab, 'nucleo/geradores.js')).href);
const ARQ = { viniverso: 'gerador/worker.js', procthreetree: 'vendor/procthreetree.worker.js', worldgen: 'vendor/worldgen.worker.js', fantasy: 'vendor/fantasy.worker.js', 'ez-tree': 'vendor/ez-tree.worker.js', seedthree: 'vendor/seedthree.worker.js', turbotwig: 'vendor/turbotwig.worker.js' };
const servidores = {};
let resposta;
globalThis.self = { postMessage: m => resposta(m) };
for (const [id, arq] of Object.entries(ARQ)) { await import(pathToFileURL(join(lab, arq)).href); servidores[id] = self.onmessage; }
const pedir = (id, msg) => new Promise(r => { resposta = r; servidores[id]({ data: msg }); });

function analisar(partes, altura) {
  const tol = altura * 1e-4, mapa = new Map(), tris = [];
  let nv = 0;
  for (const k of ['tronco', 'galhos', 'raizes', 'cipos']) {
    const p = partes[k]; if (!p || !p.index || !p.index.length) continue;
    const P = p.position, ids = new Int32Array(P.length / 3);
    for (let i = 0; i < ids.length; i++) {
      const ch = `${Math.round(P[i * 3] / tol)},${Math.round(P[i * 3 + 1] / tol)},${Math.round(P[i * 3 + 2] / tol)}`;
      let v = mapa.get(ch); if (v === undefined) { v = nv++; mapa.set(ch, v); } ids[i] = v;
    }
    for (let t = 0; t < p.index.length; t += 3) {
      const a = ids[p.index[t]], b = ids[p.index[t + 1]], c = ids[p.index[t + 2]];
      if (a !== b && b !== c && a !== c) tris.push(a, b, c);
    }
  }
  const pai = new Int32Array(nv).map((_, i) => i);
  const raiz = x => { while (pai[x] !== x) x = pai[x] = pai[pai[x]]; return x; };
  const arestas = new Map();
  for (let t = 0; t < tris.length; t += 3) {
    const v = [tris[t], tris[t + 1], tris[t + 2]];
    for (let e = 0; e < 3; e++) {
      const a = v[e], b = v[(e + 1) % 3], ch = a < b ? a * 4294967296 + b : b * 4294967296 + a;
      arestas.set(ch, (arestas.get(ch) || 0) + 1);
      const ra = raiz(a), rb = raiz(b); if (ra !== rb) pai[ra] = rb;
    }
  }
  let bordas = 0, naoVariedade = 0;
  for (const n of arestas.values()) { if (n === 1) bordas++; else if (n > 2) naoVariedade++; }
  const porPeca = new Map();
  for (let t = 0; t < tris.length; t += 3) { const r = raiz(tris[t]); porPeca.set(r, (porPeca.get(r) || 0) + 1); }
  const maior = Math.max(0, ...porPeca.values());
  return { triangulos: tris.length / 3, componentes: porPeca.size, bordas, naoVariedade, arestas: arestas.size, maiorFracao: tris.length ? maior / (tris.length / 3) : 0 };
}

const casos = [];
for (const [cid, cen] of Object.entries(CENARIOS)) for (const [gid, esp] of Object.entries(cen.escolhas)) if (esp) casos.push({ cid, gid, esp, altura: cen.altura });
// o motor autoral nos três modos de malha, na folhosa de controle e na figueira (sapopemas)
for (const esp of ['controle', 'figueira-mata-pau']) for (const modo of ['tubos', 'hibrido', 'sdf']) casos.push({ cid: 'modos', gid: 'viniverso', esp, altura: 10, modo });
for (const esp of ['coral-de-fogo', 'arvore-bronquica', 'escultura-biomorfica']) casos.push({ cid: 'outras', gid: 'viniverso', esp, altura: 3 });

const linhas = [];
for (const c of casos) {
  const ajustes = { seed: 1000 }; if (c.cid !== 'outras') ajustes.altura = c.altura; if (c.modo) ajustes.modoMalha = c.modo;
  const t0 = performance.now();
  const r = await pedir(c.gid, { id: 1, tipo: 'gerar', especie: c.esp, ajustes, opcoes: { lods: false } });
  const ms = performance.now() - t0;
  if (!r.ok) { linhas.push({ ...c, erro: r.erro.split('\n')[0] }); console.log(c.gid, c.esp, 'ERRO', r.erro.split('\n')[0]); continue; }
  const cx = r.asset.meta.caixa, H = cx ? cx.mx[1] - cx.mn[1] : c.altura;
  const a = analisar(r.asset.lods[0].partes, H || c.altura);
  const l = { cenario: c.cid, gerador: c.gid, especie: c.esp, modo: c.modo || r.asset.meta.modoMalha || null, ms: Math.round(ms), ...a, maiorFracao: +a.maiorFracao.toFixed(3) };
  linhas.push(l);
  console.log(c.cid.padEnd(14), c.gid.padEnd(13), String(c.esp).padEnd(22), String(l.modo || '').padEnd(8), `${a.triangulos} tri · ${a.componentes} peças · ${a.bordas} bordas · ${a.naoVariedade} não-variedade · maior ${(a.maiorFracao * 100).toFixed(0)}%`);
}
writeFileSync(join(lab, 'resultados/juncoes.json'), JSON.stringify({ data: new Date().toString(), tolerancia: '1e-4 × altura', linhas }, null, 1));
process.exit(0);
