const MAX_PONTOS = 120_000;
const BLOCO_BYTES = 4 * 1024 * 1024;
const tiposPly = new Map([
  ["char", [1, "getInt8"]], ["uchar", [1, "getUint8"]],
  ["short", [2, "getInt16"]], ["ushort", [2, "getUint16"]],
  ["int", [4, "getInt32"]], ["uint", [4, "getUint32"]],
  ["float", [4, "getFloat32"]], ["double", [8, "getFloat64"]],
]);
for (const [alias, tipo] of [
  ["int8", "char"], ["uint8", "uchar"], ["int16", "short"], ["uint16", "ushort"],
  ["int32", "int"], ["uint32", "uint"], ["float32", "float"], ["float64", "double"],
]) tiposPly.set(alias, tiposPly.get(tipo));

async function cabecalhoPly(arquivo) {
  const inicio = await arquivo.slice(0, 256 * 1024).text();
  const fim = /^end_header[ \t]*\r?\n/m.exec(inicio);
  if (!/^ply\r?\n/.test(inicio) || !fim) throw new Error("O cabeçalho do PLY está ausente ou incompleto.");
  const campos = inicio.slice(0, fim.index).trimEnd().split(/\r?\n/);
  const formato = campos.find((linha) => linha.startsWith("format "))?.trim().split(/\s+/)[1];
  const elementos = campos.filter((linha) => linha.startsWith("element ")).map((linha) => linha.trim().split(/\s+/));
  const vertice = elementos.find(([, , total]) => Number(total) > 0);
  const total = Number(vertice?.[2]);
  if (vertice?.[1] !== "vertex" || !Number.isSafeInteger(total)) {
    throw new Error("Exporte um PLY com os vértices XYZ no primeiro bloco de dados.");
  }

  let noVertice = false;
  let bytes = 0;
  let colunas = 0;
  const coordenadas = new Map();
  for (const linha of campos) {
    const [comando, tipo, nome] = linha.trim().split(/\s+/);
    if (comando === "element") noVertice = tipo === "vertex";
    if (comando !== "property" || !noVertice) continue;
    const medida = tiposPly.get(tipo);
    if (!medida) throw new Error("O bloco de vértices PLY precisa usar propriedades numéricas escalares.");
    if (nome === "x" || nome === "y" || nome === "z") coordenadas.set(nome, { bytes, coluna: colunas, leitor: medida[1] });
    bytes += medida[0];
    colunas += 1;
  }
  if (coordenadas.size !== 3) throw new Error("O PLY precisa conter coordenadas x, y e z, sem empacotamento.");
  const origem = new TextEncoder().encode(inicio.slice(0, fim.index + fim[0].length)).length;
  return { formato, total, bytes, origem, campos: ["x", "y", "z"].map((eixo) => coordenadas.get(eixo)) };
}

async function lerBinario(arquivo, { total, origem, bytes, campos, poucoEndian }) {
  if (!Number.isSafeInteger(origem + total * bytes) || origem + total * bytes > arquivo.size) {
    throw new Error("O arquivo termina antes dos vértices declarados.");
  }
  const passo = Math.max(1, Math.ceil(total / MAX_PONTOS));
  const porBloco = Math.max(1, Math.floor(BLOCO_BYTES / bytes));
  const amostra = [];
  for (let primeiro = 0; primeiro < total; primeiro += porBloco) {
    const ultimo = Math.min(total, primeiro + porBloco);
    const bloco = await arquivo.slice(origem + primeiro * bytes, origem + ultimo * bytes).arrayBuffer();
    const vista = new DataView(bloco);
    for (let i = Math.ceil(primeiro / passo) * passo; i < ultimo; i += passo) {
      const posicao = (i - primeiro) * bytes;
      const xyz = campos.map(({ bytes, leitor }) => vista[leitor](posicao + bytes, poucoEndian));
      if (xyz.every(Number.isFinite)) amostra.push(...xyz);
    }
  }
  return new Float64Array(amostra);
}

async function lerAscii(arquivo, { origem, total, campos }) {
  const passo = Math.max(1, Math.ceil(total / MAX_PONTOS));
  const leitor = arquivo.slice(origem).stream().pipeThrough(new TextDecoderStream()).getReader();
  const amostra = [];
  let numero = 0;
  let pendente = "";
  function lerLinha(linha) {
    if (!linha.trim()) return;
    if (numero % passo === 0) {
      const colunas = linha.trim().split(/\s+/);
      const xyz = campos.map(({ coluna }) => Number(colunas[coluna]));
      if (xyz.every(Number.isFinite)) amostra.push(...xyz);
    }
    numero += 1;
  }
  try {
    while (numero < total) {
      const { done, value } = await leitor.read();
      if (done) {
        lerLinha(pendente);
        break;
      }
      const linhas = (pendente + value).split("\n");
      pendente = linhas.pop();
      for (const linha of linhas) {
        if (numero === total) break;
        lerLinha(linha);
      }
    }
  } finally {
    await leitor.cancel();
  }
  if (numero !== total) throw new Error("O arquivo termina antes dos vértices declarados.");
  return new Float64Array(amostra);
}

export async function lerCaptura(arquivo) {
  const nome = arquivo.name.toLowerCase();
  if (nome.endsWith(".splat")) {
    if (!arquivo.size || arquivo.size % 32 !== 0) throw new Error("O SPLAT precisa usar registros de 32 bytes.");
    return lerBinario(arquivo, {
      total: arquivo.size / 32, origem: 0, bytes: 32, poucoEndian: true,
      campos: [0, 4, 8].map((bytes) => ({ bytes, leitor: "getFloat32" })),
    });
  }
  if (!nome.endsWith(".ply")) throw new Error("Selecione uma captura PLY ou SPLAT.");
  const dados = await cabecalhoPly(arquivo);
  if (dados.formato === "ascii") return lerAscii(arquivo, dados);
  if (dados.formato === "binary_little_endian" || dados.formato === "binary_big_endian") {
    return lerBinario(arquivo, { ...dados, poucoEndian: dados.formato === "binary_little_endian" });
  }
  throw new Error("A codificação do PLY é desconhecida.");
}
