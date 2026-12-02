import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const LIMITE_MEDIANA_M = 0.05;
const texto = (valor) => typeof valor === "string" && valor.trim().length > 0;
const positivo = (valor) => Number.isFinite(valor) && valor > 0;

function lerDistancias(entradas, pontos, grupo) {
  if (!Array.isArray(entradas)) throw new Error(`Informe uma lista em ${grupo}.`);
  const pares = new Set();
  const ids = new Set();
  return entradas.map((medida, i) => {
    const { id, de, ate, metros } = medida ?? {};
    if (!texto(id) || !texto(de) || !texto(ate) || de === ate || !positivo(metros)) {
      throw new Error(`${grupo}[${i}] precisa de ID, dois pontos distintos e uma distância positiva em metros.`);
    }
    const par = JSON.stringify([de, ate].sort());
    if (ids.has(id) || pares.has(par)) throw new Error(`ID ou par repetido em ${grupo}: ${id}.`);
    ids.add(id);
    pares.add(par);

    const coordenadas = [de, ate].map((ponto) => {
      const xyz = Object.hasOwn(pontos, ponto) ? pontos[ponto] : null;
      if (!Array.isArray(xyz) || xyz.length !== 3 || !xyz.every(Number.isFinite)) {
        throw new Error(`Informe três coordenadas numéricas para o ponto ${ponto}.`);
      }
      return xyz;
    });
    const [inicio, fim] = coordenadas;
    const unidades = Math.hypot(...fim.map((valor, eixo) => valor - inicio[eixo]));
    if (!positivo(unidades)) throw new Error(`Distância inválida no modelo para ${id}.`);
    return { id, de, ate, metros, unidades };
  });
}

function medirErros(distancias, escala) {
  const medidas = distancias.map(({ id, de, ate, metros, unidades }) => {
    const modeloM = unidades * escala;
    if (!positivo(modeloM)) throw new Error(`Distância convertida inválida para ${id}.`);
    return { id, de, ate, referenciaM: metros, modeloM, erroM: modeloM - metros };
  });
  const absolutos = medidas.map(({ erroM }) => Math.abs(erroM)).sort((a, b) => a - b);
  const meio = Math.floor(absolutos.length / 2);
  const medianaM = absolutos.length % 2
    ? absolutos[meio]
    : absolutos[meio - 1] / 2 + absolutos[meio] / 2;
  return { total: medidas.length, medianaAbsolutaM: medianaM, maiorAbsolutoM: absolutos.at(-1), medidas };
}

export function validarMedidasGaleria(entrada) {
  const { origem, unidadeModelo, pontosModelo } = entrada ?? {};
  if (origem !== "sintetica" && origem !== "campo") throw new Error('Use origem "sintetica" ou "campo".');
  if (!texto(unidadeModelo) || !pontosModelo || typeof pontosModelo !== "object" || Array.isArray(pontosModelo)) {
    throw new Error("Informe a unidade e as coordenadas dos pontos do modelo.");
  }
  const ajuste = lerDistancias(entrada.controles, pontosModelo, "controles");
  const teste = lerDistancias(entrada.verificacoes, pontosModelo, "verificações");
  const pontosAjuste = new Set(ajuste.flatMap(({ de, ate }) => [de, ate]));
  if (pontosAjuste.size < 4) throw new Error("O ajuste precisa de pelo menos quatro pontos de controle.");
  if (teste.length < 6) throw new Error("Informe pelo menos seis distâncias de verificação.");
  const reutilizado = teste.find(({ de, ate }) => pontosAjuste.has(de) || pontosAjuste.has(ate));
  if (reutilizado) throw new Error(`A verificação ${reutilizado.id} reutiliza um ponto de controle.`);

  // Minimiza a soma de (escala × distância no modelo − distância de referência)².
  const produto = ajuste.reduce((soma, { unidades, metros }) => soma + unidades * metros, 0);
  const quadrados = ajuste.reduce((soma, { unidades }) => soma + unidades ** 2, 0);
  const escala = produto / quadrados;
  if (!positivo(escala)) throw new Error("A escala calculada precisa ser finita e positiva.");

  const verificacoes = medirErros(teste, escala);
  return {
    origem,
    geometriaFisica: origem === "sintetica" ? "nao-medida" : "referencias-informadas",
    unidadeModelo,
    escalaMetrosPorUnidade: escala,
    controles: medirErros(ajuste, escala),
    verificacoes,
    criterio: {
      limiteMedianaM: LIMITE_MEDIANA_M,
      medianaDentroDoLimite: verificacoes.medianaAbsolutaM <= LIMITE_MEDIANA_M + 1e-12,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) throw new Error("Uso: node scripts/validar-medidas-galeria.mjs <medidas.json>");
    const entrada = JSON.parse(await readFile(process.argv[2], "utf8"));
    console.log(JSON.stringify(validarMedidasGaleria(entrada), null, 2));
  } catch (erro) {
    console.error(erro.message);
    process.exitCode = 1;
  }
}
