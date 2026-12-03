import assert from "node:assert/strict";
import { test } from "node:test";
import { exportarCaixaGlb, geometriaDaCaixa } from "../gaussian-splatting/caixa-galeria.js";
import { estimarCaixa } from "../gaussian-splatting/estimar-caixa.js";
import { lerCaptura } from "../gaussian-splatting/ler-captura.js";
import { criarProjeto, lerProjeto, urlDaVisita } from "../gaussian-splatting/projeto-galeria.js";
import { capturaPly, pontosDaSala } from "./dados/captura-caixa.mjs";

test("Ajusta uma caixa a um PLY rotacionado, com escala arbitrária e pontos soltos", async () => {
  const arquivo = new File([capturaPly()], "sala-teste.ply");
  const amostra = await lerCaptura(arquivo);
  const { medidas } = estimarCaixa(amostra);
  const escala = 8 / medidas.largura;
  assert.ok(Math.abs(escala - 0.5) < 0.002);
  assert.ok(Math.abs(medidas.profundidade * escala - 6) < 0.035);
  assert.ok(Math.abs(medidas.altura * escala - 3.2) < 0.035);
});

test("Abre SPLAT com Z vertical e recusa dados truncados", async () => {
  const pontos = pontosDaSala();
  const blob = Buffer.alloc(pontos.length * 32);
  for (const [i, [x, y, z]] of pontos.entries()) {
    blob.writeFloatLE(x, i * 32);
    blob.writeFloatLE(z, i * 32 + 4);
    blob.writeFloatLE(y, i * 32 + 8);
  }
  const amostra = await lerCaptura(new File([blob], "galeria.splat"));
  assert.ok(Math.abs(estimarCaixa(amostra, "z").medidas.altura - 6.4) < 0.001);
  await assert.rejects(lerCaptura(new File([capturaPly().subarray(0, -4)], "incompleto.ply")), /termina antes/);
});

test("Lê o PLY ASCII com propriedades fora de ordem", async () => {
  const arquivo = new File(["ply\nformat ascii 1.0\nelement vertex 2\nproperty float z\nproperty float x\nproperty float y\nend_header\n3 1 2\n6 4 5"], "pontos.ply");
  assert.deepEqual(Array.from(await lerCaptura(arquivo)), [1, 2, 3, 4, 5, 6]);
});

test("Exporta GLB métrico com piso e quatro paredes em dez triângulos", () => {
  const sala = { largura: 7.48, profundidade: 6.11, altura: 3.4 };
  assert.equal(geometriaDaCaixa(sala).indices.length / 3, 10);
  const glb = Buffer.from(exportarCaixaGlb(sala));
  assert.equal(glb.toString("ascii", 0, 4), "glTF");
  assert.equal(glb.readUInt32LE(8), glb.length);
  const gltf = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
  assert.deepEqual(gltf.accessors[0].max, [7.48, 3.4, 6.11].map(Math.fround));
  assert.equal(gltf.accessors[3].count, 30);
});

test("Preserva as medidas e o ponto fixo no link, sem incluir o scan", () => {
  const projeto = criarProjeto();
  projeto.obras.push({ id: "uma-obra", nome: "Clara Camarão", x: 3, z: 2, altura: 2.4, azimute: 180,
    modelo: { tipo: "catalogo", id: "clara" } });
  const url = new URL(urlDaVisita(projeto, "outro"));
  assert.equal(url.searchParams.get("ponto"), "outro");
  assert.deepEqual(lerProjeto(JSON.parse(decodeURIComponent(url.hash.slice(1)))), projeto);
  assert.throws(() => lerProjeto({ ...projeto, sala: { largura: -1, profundidade: 6, altura: 3 } }), /projeto/);
});
