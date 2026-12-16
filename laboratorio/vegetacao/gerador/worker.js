// Web Worker do gerador autoral. Recebe os controles universais do laboratório (fatores relativos ao preset),
// converte para os parâmetros nativos e devolve o asset no formato comum, transferindo os buffers sem cópia.
import { gerar, transferiveis, catalogo } from './gerar.js';
import { ESPECIES, PADRAO, mesclar } from './especies.js';

const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const f = (aj, k, d = 1) => (aj[k] == null ? d : aj[k]);

/** Controles universais → parâmetros do motor. Os mesmos nomes valem para todos os geradores do laboratório. */
export function traduzir(especie, aj) {
  const p = mesclar(PADRAO, ESPECIES[especie] || ESPECIES.controle);
  const o = {};
  if (aj.seed != null) o.seed = aj.seed;
  if (aj.altura) o.altura = aj.altura;
  o.raioTronco = p.raioTronco * f(aj, 'espessura') * (aj.altura ? aj.altura / p.altura : 1);
  o.ramos = p.ramos * f(aj, 'ramos');
  o.profundidade = lim(p.profundidade + Math.round(f(aj, 'profundidade', 0)), 1, 14);
  o.tortuosidade = p.tortuosidade * f(aj, 'tortuosidade');
  o.curvatura = lim(p.curvatura + f(aj, 'curvatura', 0), -1.5, 1.5);
  o.angulo = lim(p.angulo * f(aj, 'angulo'), 5, 120);
  o.distribuicao = lim(p.distribuicao + f(aj, 'distribuicao', 0) * 0.5, 0, 1);
  o.expoenteRaio = lim(p.expoenteRaio * Math.pow(f(aj, 'espessuraGalhos'), 0.35), 1.6, 4);
  o.raioPonta = p.raioPonta * f(aj, 'espessuraGalhos') * (aj.altura ? aj.altura / p.altura : 1);
  o.raizesQuantidade = f(aj, 'raizesQuantidade');
  o.raizesComprimento = f(aj, 'raizesComprimento');
  o.folhas = { densidade: (p.folhas.densidade || 0) * f(aj, 'folhasDensidade'), distribuicao: lim((p.folhas.distribuicao ?? 0.3) + f(aj, 'folhasDistribuicao', 0) * 0.5, 0, 1) };
  if (aj.altura) o.folhas.tamanho = p.folhas.tamanho * Math.sqrt(aj.altura / p.altura);
  o.malha = { resolucao: (p.malha.resolucao ?? 1) * f(aj, 'resolucao') };
  if (aj.modoMalha) o.malha.modo = aj.modoMalha;
  if (aj.colar != null) o.malha.colar = aj.colar;
  if (aj.algoritmo) o.algoritmo = aj.algoritmo;
  if (aj.lsystem) o.lsystem = aj.lsystem;
  if (aj.cipos != null) o.cipos = { quantidade: Math.round((p.cipos.quantidade || 0) * aj.cipos) };
  return o;
}

export const info = {
  id: 'viniverso', nome: 'Viniverso (autoral)', licenca: 'do projeto', repositorio: 'laboratorio/vegetacao/gerador',
  motor: 'JS puro em Web Worker, sem three.js; colonização do espaço, L-system e Weber–Penn; tubos PTF + SDF/Marching Cubes',
  especies: catalogo().map(c => ({ id: c.id, nome: `${c.nome} · ${c.bioma}`, algoritmo: c.algoritmo, nota: c.nota })),
  controles: ['seed', 'altura', 'espessura', 'ramos', 'profundidade', 'tortuosidade', 'curvatura', 'angulo', 'distribuicao', 'espessuraGalhos', 'raizesQuantidade', 'raizesComprimento', 'folhasDensidade', 'folhasDistribuicao', 'resolucao'],
  partes: { tronco: 'exata', galhos: 'exata', raizes: 'exata', cipos: 'exata', folhas: 'exata' },
  lodsNativos: true,
};

self.onmessage = (e) => {
  const m = e.data;
  try {
    if (m.tipo === 'catalogo') { self.postMessage({ id: m.id, ok: true, catalogo: info }); return; }
    const asset = gerar(m.especie, traduzir(m.especie, m.ajustes || {}), { lods: m.opcoes?.lods !== false });
    self.postMessage({ id: m.id, ok: true, asset }, transferiveis(asset));
  } catch (err) {
    self.postMessage({ id: m.id, ok: false, erro: String((err && err.stack) || err) });
  }
};
