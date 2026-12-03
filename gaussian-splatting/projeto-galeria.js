export const catalogoMontagem = {
  clara: { nome: "Clara Camarão", url: new URL("../modelos/clara-camarao.glb", import.meta.url).href },
};
export const eixosMedidas = ["largura", "profundidade", "altura"];
export const nomesPontos = { entrada: "Entrada", outro: "Outro lado" };
const finito = Number.isFinite;
const positivo = (valor) => finito(valor) && valor > 0;
const identificador = (valor) => typeof valor === "string" && /^[a-z0-9-]+$/.test(valor);

export function criarProjeto(sala = { largura: 8, profundidade: 6, altura: 3.2 }, origem = "exemplo") {
  return {
    versao: 1, origem, sala,
    pontos: {
      entrada: { x: sala.largura / 2, z: sala.profundidade * 0.92 },
      outro: { x: sala.largura / 2, z: sala.profundidade * 0.08 },
    },
    obras: [],
  };
}

export function ajustarPonto({ x, z }, sala) {
  return { x: Math.max(0, Math.min(x, sala.largura)), z: Math.max(0, Math.min(z, sala.profundidade)) };
}

export function lerProjeto(entrada) {
  const { versao, sala, pontos, obras, origem } = entrada ?? {};
  if (versao !== 1 || !sala || !eixosMedidas.every((eixo) => positivo(sala[eixo])) ||
    !Object.keys(nomesPontos).every((id) => finito(pontos?.[id]?.x) && finito(pontos?.[id]?.z)) ||
    !Array.isArray(obras) || !["exemplo", "estimada", "escalada", "informada"].includes(origem)) {
    throw new Error("O arquivo não contém um projeto de galeria válido.");
  }
  const medidas = Object.fromEntries(eixosMedidas.map((eixo) => [eixo, sala[eixo]]));
  const resultados = criarProjeto(medidas, origem);
  for (const id of Object.keys(nomesPontos)) resultados.pontos[id] = ajustarPonto(pontos[id], sala);
  const ids = new Set();
  for (const obra of obras) {
    const { id, nome, altura, x, z, azimute, modelo } = obra ?? {};
    if (!identificador(id) || ids.has(id) || typeof nome !== "string" || !nome.trim() ||
      !positivo(altura) || !finito(x) || !finito(z) || !finito(azimute) ||
      !((modelo?.tipo === "catalogo" && Object.hasOwn(catalogoMontagem, modelo.id)) ||
        (modelo?.tipo === "arquivo" && identificador(modelo.id) && typeof modelo.nome === "string"))) {
      throw new Error("Uma das obras tem dados de montagem inválidos.");
    }
    ids.add(id);
    const recurso = modelo.tipo === "catalogo"
      ? { tipo: modelo.tipo, id: modelo.id }
      : { tipo: modelo.tipo, id: modelo.id, nome: modelo.nome };
    resultados.obras.push({ id, nome, altura, ...ajustarPonto({ x, z }, sala), azimute, modelo: recurso });
  }
  return resultados;
}

export function urlDaVisita(projeto, ponto) {
  const url = new URL("./montagem.html", import.meta.url);
  url.searchParams.set("modo", "visita");
  url.searchParams.set("ponto", ponto);
  url.hash = encodeURIComponent(JSON.stringify(projeto));
  return url.href;
}
