export function geometriaDaCaixa({ largura: l, profundidade: p, altura: h }) {
  const piso = [0.69, 0.56, 0.4];
  const parede = [0.9, 0.86, 0.77];
  const faces = [
    { normal: [0, 1, 0], cor: piso, pontos: [[0, 0, 0], [0, 0, p], [l, 0, p], [l, 0, 0]] },
    { normal: [0, 0, 1], cor: parede, pontos: [[0, 0, 0], [l, 0, 0], [l, h, 0], [0, h, 0]] },
    { normal: [0, 0, -1], cor: parede, pontos: [[l, 0, p], [0, 0, p], [0, h, p], [l, h, p]] },
    { normal: [1, 0, 0], cor: parede, pontos: [[0, 0, p], [0, 0, 0], [0, h, 0], [0, h, p]] },
    { normal: [-1, 0, 0], cor: parede, pontos: [[l, 0, 0], [l, 0, p], [l, h, p], [l, h, 0]] },
  ];
  return {
    posicoes: new Float32Array(faces.flatMap(({ pontos }) => pontos.flat())),
    normais: new Float32Array(faces.flatMap(({ normal }) => [...normal, ...normal, ...normal, ...normal])),
    cores: new Float32Array(faces.flatMap(({ cor }) => [...cor, ...cor, ...cor, ...cor])),
    indices: new Uint16Array(faces.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((k) => k + i * 4))),
  };
}

export function exportarCaixaGlb(sala) {
  const { posicoes, normais, cores, indices } = geometriaDaCaixa(sala);
  const segmentos = [posicoes, normais, cores, indices];
  let byteLength = 0;
  const bufferViews = segmentos.map((grupo, i) => {
    const vista = { buffer: 0, byteOffset: byteLength, byteLength: grupo.byteLength, target: i === 3 ? 34963 : 34962 };
    byteLength += grupo.byteLength;
    return vista;
  });
  const acesso = (bufferView) => ({ bufferView, componentType: 5126, count: posicoes.length / 3, type: "VEC3" });
  const desenho = {
    asset: { version: "2.0", generator: "Viniverso · Montagem de galeria" },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: "Sala em metros" }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: 3, material: 0 }] }],
    materials: [{ pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1 } }],
    buffers: [{ byteLength }], bufferViews,
    accessors: [
      { ...acesso(0), min: [0, 0, 0], max: [sala.largura, sala.altura, sala.profundidade].map(Math.fround) },
      acesso(1),
      acesso(2),
      { bufferView: 3, componentType: 5123, count: indices.length, type: "SCALAR" },
    ],
  };
  const json = new TextEncoder().encode(JSON.stringify(desenho));
  const tamanhoJson = Math.ceil(json.length / 4) * 4;
  const bytes = new Uint8Array(28 + tamanhoJson + byteLength);
  const vista = new DataView(bytes.buffer);
  vista.setUint32(0, 0x46546c67, true);
  vista.setUint32(4, 2, true);
  vista.setUint32(8, bytes.length, true);
  vista.setUint32(12, tamanhoJson, true);
  vista.setUint32(16, 0x4e4f534a, true);
  bytes.fill(0x20, 20, 20 + tamanhoJson);
  bytes.set(json, 20);
  const inicioBinario = 20 + tamanhoJson;
  vista.setUint32(inicioBinario, byteLength, true);
  vista.setUint32(inicioBinario + 4, 0x004e4942, true);
  for (const [i, grupo] of segmentos.entries()) {
    bytes.set(new Uint8Array(grupo.buffer), inicioBinario + 8 + bufferViews[i].byteOffset);
  }
  return bytes;
}
