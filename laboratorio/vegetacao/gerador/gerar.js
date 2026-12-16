// Viniverso · Orquestração: parâmetros → esqueleto → raízes/cipós → malhas (LOD0..2) no formato comum.
import { Aleatorio, criarRuido, hash } from './base.js';
import { Esqueleto, TIPO, colonizacao, lsystem, weberPenn, calcularRaios, calcularOrdens, podar, deformar, normalizarAltura } from './esqueleto.js';
import { gerarRaizes, cipos } from './raizes.js';
import { construirMalha, ATLAS_FOLHAS } from './malha.js';
import { completar, ESPECIES } from './especies.js';

export const FORMATO = 'viniverso.vegetacao/1';

/** Os três LODs estruturais: em vez de simplificar a malha pronta, o motor reveste o mesmo esqueleto com menos
 *  segmentos, poda os ramos finos e troca muitas folhas pequenas por poucas maiores (área de folhagem ≈ constante). */
export const LODS = [
  { resolucao: 1, folhasFator: 1, folhasEscala: 1 },
  { resolucao: 0.5, folhasFator: 0.45, folhasEscala: 1.35, raioMinimoRel: 1.2 },
  { resolucao: 0.25, folhasFator: 0.18, folhasEscala: 2.0, raioMinimoRel: 2.2, sdf: false },
];

export function gerar(especie, ajustes = {}, { lods = true, esqueleto: comEsqueleto = true } = {}) {
  const t0 = performance.now();
  const op = completar(especie, ajustes);
  const seed = op.seed >>> 0;
  const rnd = new Aleatorio(hash(seed, 1)), ruido = criarRuido(hash(seed, 2));
  const esq = new Esqueleto();
  let infoCrescimento;
  if (op.algoritmo === 'lsystem') infoCrescimento = lsystem(esq, op, rnd, ruido);
  else if (op.algoritmo === 'weberpenn') infoCrescimento = weberPenn(esq, op, rnd, ruido);
  else infoCrescimento = colonizacao(esq, op, rnd, ruido);
  const tCresc = performance.now();
  calcularRaios(esq, op);
  calcularOrdens(esq);
  podar(esq, op.profundidade);
  calcularRaios(esq, op);
  calcularOrdens(esq);
  deformar(esq, op, ruido);
  if (op.algoritmo === 'lsystem' && op.normalizar !== false) normalizarAltura(esq, op.altura);
  const nArvore = esq.nos.length;
  const tEsq = performance.now();
  gerarRaizes(esq, op, new Aleatorio(hash(seed, 3)), ruido);
  cipos(esq, op, new Aleatorio(hash(seed, 4)), ruido);
  const tRaiz = performance.now();
  const niveis = lods ? LODS : [LODS[0]];
  const saida = [], tMalha = [];
  for (const L of niveis) {
    const t = performance.now();
    const cfg = { ...L, raioMinimo: Math.min((L.raioMinimoRel ?? 0) * op.raioPonta, op.raioTronco * 0.35) };
    const { partes, info } = construirMalha(esq, op, hash(seed, 5), cfg);
    let tri = 0, ver = 0;
    for (const k in partes) { tri += partes[k].index.length / 3; ver += partes[k].position.length / 3; }
    saida.push({ partes, triangulos: tri, vertices: ver, info });
    tMalha.push(performance.now() - t);
  }
  const caixa = esq.caixa();
  const n = esq.nos.length;
  let esqSaida = null;
  if (comEsqueleto) {
    esqSaida = { posicao: new Float32Array(n * 3), raio: new Float32Array(n), pai: new Int32Array(n), tipo: new Uint8Array(n) };
    esq.nos.forEach((no, i) => { esqSaida.posicao.set(no.p, i * 3); esqSaida.raio[i] = no.r; esqSaida.pai[i] = no.pai; esqSaida.tipo[i] = no.tipo; });
  }
  const preset = ESPECIES[especie] || ESPECIES.controle;
  return {
    formato: FORMATO, gerador: 'viniverso', especie, nome: preset.nome, seed,
    lods: saida, esqueleto: esqSaida,
    meta: {
      folha: op.folhas.forma, atlasFolhas: ATLAS_FOLHAS, uvFolha: 'atlas-lab', agua: op.agua, altura: op.altura,
      caixa, bioma: preset.bioma, cientifico: preset.cientifico, nota: preset.nota, algoritmo: op.algoritmo, modoMalha: op.malha.modo,
      corCasca: op.casca.cor, corFolha: op.folhas.cor,
    },
    tempos: { total: performance.now() - t0, crescimento: tCresc - t0, esqueleto: tEsq - tCresc, raizes: tRaiz - tEsq, malha: tMalha },
    info: { nosArvore: nArvore, nos: n, crescimento: infoCrescimento, lod0: saida[0].info },
  };
}

/** Lista os buffers para transferir sem cópia ao postMessage. */
export function transferiveis(asset) {
  const out = new Set();
  for (const L of asset.lods) for (const k in L.partes) for (const a of Object.values(L.partes[k])) if (a && a.buffer) out.add(a.buffer);
  if (asset.esqueleto) for (const a of Object.values(asset.esqueleto)) out.add(a.buffer);
  return [...out];
}

export function catalogo() {
  return Object.entries(ESPECIES).map(([id, e]) => ({ id, nome: e.nome, cientifico: e.cientifico, bioma: e.bioma, nota: e.nota, algoritmo: e.algoritmo || 'colonizacao' }));
}

export { TIPO };
