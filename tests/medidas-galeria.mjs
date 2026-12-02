import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { validarMedidasGaleria } from "../scripts/validar-medidas-galeria.mjs";

const exemplo = JSON.parse(readFileSync(new URL("./dados/medidas-galeria-sinteticas.json", import.meta.url), "utf8"));
const proximo = (valor, esperado) => assert.ok(Math.abs(valor - esperado) < 1e-9, `${valor} ≠ ${esperado}`);

test("Recupera a escala e encontra a diferença no vão em seis distâncias independentes", () => {
  const relatorio = validarMedidasGaleria(exemplo);
  proximo(relatorio.escalaMetrosPorUnidade, 0.5);
  proximo(relatorio.controles.maiorAbsolutoM, 0);
  proximo(relatorio.verificacoes.medianaAbsolutaM, 0.025);
  proximo(relatorio.verificacoes.maiorAbsolutoM, 0.07);
  assert.equal(relatorio.verificacoes.total, 6);
  assert.equal(relatorio.criterio.medianaDentroDoLimite, true);
  assert.equal(relatorio.geometriaFisica, "nao-medida");
});

test("Mantém a escala quando o modelo muda de origem e orientação", () => {
  const entrada = structuredClone(exemplo);
  for (const [ponto, [x, y, z]] of Object.entries(entrada.pontosModelo)) {
    entrada.pontosModelo[ponto] = [100 + y, -60 + z, x - 30];
  }
  const relatorio = validarMedidasGaleria(entrada);
  proximo(relatorio.escalaMetrosPorUnidade, 0.5);
  proximo(relatorio.verificacoes.medianaAbsolutaM, 0.025);
});

test("Erro nas verificações reprova o limite sem afetar a escala calculada", () => {
  const entrada = structuredClone(exemplo);
  for (const medida of entrada.verificacoes) medida.metros += 0.2;
  const relatorio = validarMedidasGaleria(entrada);
  proximo(relatorio.escalaMetrosPorUnidade, 0.5);
  proximo(relatorio.verificacoes.medianaAbsolutaM, 0.19);
  proximo(relatorio.verificacoes.maiorAbsolutoM, 0.23);
  assert.equal(relatorio.criterio.medianaDentroDoLimite, false);
});

test("Rejeita verificações repetidas ou com ponto usado no ajuste", () => {
  const entrada = structuredClone(exemplo);
  entrada.verificacoes[0].de = "controle-a";
  assert.throws(() => validarMedidasGaleria(entrada), /reutiliza um ponto de controle/);

  const repetida = structuredClone(exemplo);
  const { de, ate, metros } = repetida.verificacoes[0];
  repetida.verificacoes.push({ id: "repetida", de: ate, ate: de, metros });
  assert.throws(() => validarMedidasGaleria(repetida), /par repetido/);
});

test("Exige controles, verificações e coordenadas suficientes", () => {
  assert.throws(() => validarMedidasGaleria({ ...exemplo, controles: exemplo.controles.slice(0, 2) }), /quatro pontos/);
  assert.throws(() => validarMedidasGaleria({ ...exemplo, verificacoes: exemplo.verificacoes.slice(0, 5) }), /seis distâncias/);
  const entrada = structuredClone(exemplo);
  entrada.pontosModelo["canto-sala"] = [12, 20, "31"];
  assert.throws(() => validarMedidasGaleria(entrada), /coordenadas numéricas/);
});
