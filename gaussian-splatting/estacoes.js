export const galeriaPiloto = {
  id: "piloto",
  estacoes: [
    { id: "clara", modelo: "clara-camarao", titulo: "Clara Camarão", imagem: "clara-camarao.webp" },
    { id: "felipe", modelo: "felipe-camarao", titulo: "Felipe Camarão", imagem: "camaraoprint.jpg" },
    { id: "as-cartas", modelo: "felipe-clara", titulo: "Felipe e Clara Camarão", imagem: "felipe-clara.jpg" },
  ],
};

export function enderecoEstacao(baseSite, estacao) {
  const base = new URL(baseSite);
  base.pathname = base.pathname.replace(/\/index\.html$/, "/");
  if (!base.pathname.endsWith("/")) base.pathname += "/";
  const url = new URL("gaussian-splatting/", base);
  url.searchParams.set("galeria", galeriaPiloto.id);
  url.searchParams.set("estacao", estacao.id);
  return url;
}

export function resolverEstacao(parametros) {
  const galerias = parametros.getAll("galeria");
  const estacoes = parametros.getAll("estacao");
  if (!galerias.length && !estacoes.length) return { estado: "catalogo" };
  if (galerias.length === 1 && galerias[0] === galeriaPiloto.id && estacoes.length === 1) {
    const estacao = galeriaPiloto.estacoes.find(({ id }) => id === estacoes[0]);
    if (estacao) return { estado: "obra", estacao };
  }
  return { estado: "indisponivel" };
}
