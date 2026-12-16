// Registro dos geradores: cada um é um Web Worker que fala o mesmo protocolo ({tipo:'gerar', especie, ajustes} →
// asset no formato comum). O renderizador nunca importa código de biblioteca: só recebe arrays.
const BASE = new URL('../', import.meta.url);

export const GERADORES = [
  { id: 'viniverso', nome: 'Viniverso (autoral)', url: new URL('gerador/worker.js', BASE) },
  { id: 'procthreetree', nome: 'ProcThreeTree', url: new URL('vendor/procthreetree.worker.js', BASE) },
  { id: 'worldgen', nome: 'threejs-worldgen', url: new URL('vendor/worldgen.worker.js', BASE) },
  { id: 'fantasy', nome: 'Fantasy Trees', url: new URL('vendor/fantasy.worker.js', BASE) },
  { id: 'ez-tree', nome: 'EZ-Tree', url: new URL('vendor/ez-tree.worker.js', BASE) },
  { id: 'seedthree', nome: 'SeedThree', url: new URL('vendor/seedthree.worker.js', BASE) },
  { id: 'turbotwig', nome: 'TurboTwig', url: new URL('vendor/turbotwig.worker.js', BASE) },
];

/** Cenários de comparação: a espécie mais próxima que cada gerador oferece (null = não tem nada equivalente). */
export const CENARIOS = {
  manguezal: { nome: 'Manguezal', escolhas: { viniverso: 'mangue-vermelho', procthreetree: 'Red Mangrove', worldgen: 'mangrove', fantasy: 'cypress', 'ez-tree': null, seedthree: null, turbotwig: null }, altura: 8 },
  caatinga: { nome: 'Caatinga', escolhas: { viniverso: 'jurema-preta', procthreetree: 'Mimosa tenuiflora', worldgen: 'thornShrub', fantasy: 'bonsai', 'ez-tree': 'Bush 1', seedthree: 'creosote', turbotwig: null }, altura: 5 },
  cacto: { nome: 'Cacto colunar', escolhas: { viniverso: 'mandacaru', procthreetree: null, worldgen: 'cactus', fantasy: null, 'ez-tree': null, seedthree: 'saguaro', turbotwig: null }, altura: 6 },
  'mata-atlantica': { nome: 'Mata Atlântica (emergente)', escolhas: { viniverso: 'jequitiba-rosa', procthreetree: 'Cariniana legalis', worldgen: 'jungleEmergent', fantasy: 'strangler', 'ez-tree': 'Ash Large', seedthree: 'tulipPoplar', turbotwig: 'broadleaf' }, altura: 22 },
  controle: { nome: 'Folhosa de controle', escolhas: { viniverso: 'controle', procthreetree: 'English Oak', worldgen: 'oak', fantasy: 'oak', 'ez-tree': 'Oak Large', seedthree: 'whiteOak', turbotwig: 'broadleaf' }, altura: 10 },
};

const workers = new Map();
let seq = 0;

function abrir(id) {
  if (workers.has(id)) return workers.get(id);
  const g = GERADORES.find(x => x.id === id);
  const t0 = performance.now();
  const w = new Worker(g.url, { type: 'module' });
  const st = { w, pend: new Map(), info: null, tCarga: null, t0 };
  w.onmessage = (e) => { const p = st.pend.get(e.data.id); if (p) { st.pend.delete(e.data.id); p(e.data); } };
  w.onerror = (e) => { for (const p of st.pend.values()) p({ ok: false, erro: e.message || 'erro no worker' }); st.pend.clear(); };
  workers.set(id, st);
  return st;
}

function pedir(st, msg) {
  return new Promise(r => { const id = ++seq; st.pend.set(id, r); st.w.postMessage({ ...msg, id }); });
}

/** Carrega o worker e o catálogo do gerador; mede o tempo de carregamento do módulo (rede + compilação). */
export async function catalogo(id) {
  const st = abrir(id);
  if (st.info) return st.info;
  const r = await pedir(st, { tipo: 'catalogo' });
  if (!r.ok) throw new Error(r.erro);
  st.tCarga = performance.now() - st.t0;
  st.info = { ...r.catalogo, tCarga: st.tCarga };
  return st.info;
}

/** Gera um espécime. Devolve o asset e as medidas de ida e volta (tempo total, bytes transferidos). */
export async function gerar(id, especie, ajustes, opcoes = {}) {
  const st = abrir(id);
  await catalogo(id);
  const t0 = performance.now();
  const r = await pedir(st, { tipo: 'gerar', especie, ajustes, opcoes });
  const dt = performance.now() - t0;
  if (!r.ok) throw new Error(r.erro);
  let bytes = 0;
  for (const L of r.asset.lods) for (const k in L.partes) for (const a of Object.values(L.partes[k])) if (a && a.byteLength) bytes += a.byteLength;
  if (r.asset.texturas) for (const t of Object.values(r.asset.texturas)) if (t?.rgba) bytes += t.rgba.byteLength;
  r.asset.medidas = { idaVolta: dt, bytes, tCargaWorker: st.tCarga };
  return r.asset;
}

/** Encerra um worker (útil para medir o carregamento a frio de novo). */
export function fechar(id) { const st = workers.get(id); if (st) { st.w.terminate(); workers.delete(id); } }
