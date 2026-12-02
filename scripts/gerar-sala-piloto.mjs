import { readFileSync, writeFileSync } from "node:fs";
import { BoxGeometry, Color } from "../gaussian-splatting/vendor/three-0.180.0/build/three.module.min.js";

const pasta = new URL("../gaussian-splatting/dados/", import.meta.url);
const sala = JSON.parse(readFileSync(new URL("sala-piloto.json", pasta), "utf8"));
const cubo = new BoxGeometry(1, 1, 1);
const dados = [cubo.attributes.position.array, cubo.attributes.normal.array, cubo.index.array];
const buffers = dados.map((valores) => Buffer.from(valores.buffer, valores.byteOffset, valores.byteLength));
const binario = Buffer.concat(buffers);
const materiais = ["#d6cdc0", "#faf5eb", "#aa7753"].map((cor) => ({
  pbrMetallicRoughness: { baseColorFactor: [...new Color(cor).toArray(), 1], metallicFactor: 0, roughnessFactor: 1 },
}));
const gltf = {
  asset: { version: "2.0", generator: "Viniverso · Sala piloto" },
  scene: 0,
  scenes: [{ nodes: [] }],
  nodes: [],
  materials: materiais,
  meshes: materiais.map((_, material) => ({ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material }] })),
  buffers: [{ byteLength: binario.length }],
  bufferViews: [],
  accessors: [
    { bufferView: 0, componentType: 5126, count: cubo.attributes.position.count, type: "VEC3", min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5] },
    { bufferView: 1, componentType: 5126, count: cubo.attributes.normal.count, type: "VEC3" },
    { bufferView: 2, componentType: 5123, count: cubo.index.count, type: "SCALAR" },
  ],
};

let deslocamento = 0;
for (const [i, buffer] of buffers.entries()) {
  gltf.bufferViews.push({ buffer: 0, byteOffset: deslocamento, byteLength: buffer.length, target: i === 2 ? 34963 : 34962 });
  deslocamento += buffer.length;
}

function no(dadosNo) {
  return gltf.nodes.push(dadosNo) - 1;
}

function caixa(name, mesh, translation, scale) {
  return no({ name, mesh, translation, scale });
}

const { largura, profundidade, altura, espessuraParede: t, entrada } = sala;
const fimEntrada = entrada.inicioX + entrada.largura;
const cena = gltf.scenes[0].nodes;
cena.push(
  caixa("piso", 0, [largura / 2, -0.08, profundidade / 2], [largura, 0.16, profundidade]),
  caixa("parede-oeste", 1, [-t / 2, altura / 2, profundidade / 2], [t, altura, profundidade]),
  caixa("parede-leste", 1, [largura + t / 2, altura / 2, profundidade / 2], [t, altura, profundidade]),
  caixa("parede-fundo", 1, [largura / 2, altura / 2, -t / 2], [largura + 2 * t, altura, t]),
  caixa("parede-entrada-oeste", 1, [entrada.inicioX / 2, altura / 2, profundidade + t / 2], [entrada.inicioX, altura, t]),
  caixa("parede-entrada-leste", 1, [(fimEntrada + largura) / 2, altura / 2, profundidade + t / 2], [largura - fimEntrada, altura, t]),
  caixa("verga-entrada", 1, [entrada.inicioX + entrada.largura / 2, (entrada.altura + altura) / 2, profundidade + t / 2],
    [entrada.largura, altura - entrada.altura, t]),
);

for (const estacao of sala.estacoes) {
  const pedestal = caixa(`pedestal-${estacao.id}`, 2, [0, 0.45, 0], [0.66, 0.9, 0.66]);
  const meioAngulo = estacao.azimuteGraus * Math.PI / 360;
  cena.push(no({ name: `estacao-${estacao.id}`, translation: estacao.posicao,
    rotation: [0, Math.sin(meioAngulo), 0, Math.cos(meioAngulo)], children: [pedestal] }));
}

function chunk(conteudo, tipo, preenchimento) {
  const tamanho = Math.ceil(conteudo.length / 4) * 4;
  const bloco = Buffer.alloc(8 + tamanho, preenchimento);
  bloco.writeUInt32LE(tamanho, 0);
  bloco.writeUInt32LE(tipo, 4);
  conteudo.copy(bloco, 8);
  return bloco;
}

const jsonChunk = chunk(Buffer.from(JSON.stringify(gltf)), 0x4e4f534a, 0x20);
const binChunk = chunk(binario, 0x004e4942, 0);
const cabecalho = Buffer.alloc(12);
cabecalho.write("glTF");
cabecalho.writeUInt32LE(2, 4);
cabecalho.writeUInt32LE(12 + jsonChunk.length + binChunk.length, 8);
writeFileSync(new URL("sala-piloto.glb", pasta), Buffer.concat([cabecalho, jsonChunk, binChunk]));
