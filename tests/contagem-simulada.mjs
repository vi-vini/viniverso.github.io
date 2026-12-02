import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { criarContagemSimulada } from "../gaussian-splatting/contagem-simulada.js";

const sala = JSON.parse(readFileSync(new URL("../gaussian-splatting/dados/sala-piloto.json", import.meta.url), "utf8"));
const permissoes = { autorizado: true, tipo: "presencial-simulada" };
const entrada = [4, 5.5];
const oeste = [1.5, 1.6];
const leste = [6.5, 1.6];

test("Só considera entradas em zonas distintas e passagens consecutivas", () => {
  const contagem = criarContagemSimulada(sala.zonas);
  const sessao = contagem.iniciar(permissoes);
  for (const ponto of [entrada, [4.2, 5.4], oeste, leste, entrada]) contagem.registrar(sessao, ponto);
  assert.deepEqual(contagem.resumo(), {
    visitas: new Map([["oeste", 1], ["leste", 1], ["entrada", 2]]),
    passagens: [
      { origem: "entrada", destino: "oeste", total: 1 },
      { origem: "oeste", destino: "leste", total: 1 },
      { origem: "leste", destino: "entrada", total: 1 },
    ],
  });
});

test("Uma lacuna não cria passagem ou nova entrada ao retomar na mesma zona", () => {
  const contagem = criarContagemSimulada(sala.zonas);
  const sessao = contagem.iniciar(permissoes);
  for (const ponto of [entrada, oeste, null, oeste, [null, null], leste, entrada]) contagem.registrar(sessao, ponto);
  assert.deepEqual(contagem.resumo(), {
    visitas: new Map([["oeste", 1], ["leste", 1], ["entrada", 2]]),
    passagens: [
      { origem: "entrada", destino: "oeste", total: 1 },
      { origem: "leste", destino: "entrada", total: 1 },
    ],
  });
});

test("Visita remota, recusa e amostras de sessão encerrada não entram nas contagens", () => {
  const contagem = criarContagemSimulada(sala.zonas);
  for (const configuracao of [{ ...permissoes, tipo: "remota" }, { ...permissoes, autorizado: false }]) {
    const sessao = contagem.iniciar(configuracao);
    assert.equal(sessao, null);
    assert.equal(contagem.registrar(sessao, entrada), null);
  }
  const cancelada = contagem.iniciar(permissoes);
  contagem.registrar(cancelada, entrada);
  contagem.encerrar();
  assert.equal(contagem.registrar(cancelada, oeste), null);
  const nova = contagem.iniciar(permissoes);
  assert.equal(contagem.registrar(cancelada, oeste), null);
  contagem.registrar(nova, leste);
  assert.deepEqual(contagem.resumo(), {
    visitas: new Map([["oeste", 0], ["leste", 1], ["entrada", 1]]), passagens: [],
  });
  contagem.limpar();
  assert.equal(contagem.registrar(nova, entrada), null);
  assert.deepEqual(contagem.resumo(), {
    visitas: new Map([["oeste", 0], ["leste", 0], ["entrada", 0]]), passagens: [],
  });
});
