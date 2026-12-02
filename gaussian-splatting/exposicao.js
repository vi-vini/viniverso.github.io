import { enderecoEstacao, galeriaPiloto, resolverEstacao } from "./estacoes.js";

const { estado, estacao } = resolverEstacao(new URLSearchParams(location.search));
const baseSite = new URL("../", import.meta.url);
const lista = document.querySelector("#lista-estacoes");

for (const obra of galeriaPiloto.estacoes) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = enderecoEstacao(baseSite, obra).href;
  link.textContent = obra.titulo;
  if (obra === estacao) link.setAttribute("aria-current", "page");
  item.append(link);
  lista.append(item);
}
document.querySelector("#estacoes").hidden = false;

if (estado === "indisponivel") document.querySelector("#estacao-indisponivel").hidden = false;

if (estacao) {
  document.title = `${estacao.titulo} · Exposição piloto · Viniverso`;
  document.querySelector("#titulo").textContent = estacao.titulo;
  document.querySelector("#descricao").textContent = "Exposição piloto";
  document.querySelector("#ver-obra").href = new URL(`#modelo-${estacao.modelo}`, baseSite).href;
  const sala = new URL("./sala.html", import.meta.url);
  sala.search = enderecoEstacao(baseSite, estacao).search;
  document.querySelector("#ver-galeria").href = sala.href;
  const imagem = document.querySelector("#imagem-obra");
  imagem.alt = `Escultura ${estacao.titulo}`;
  imagem.src = new URL(`img/${estacao.imagem}`, baseSite).href;
  document.querySelector("#obra").hidden = false;
  document.querySelector("#titulo-galeria").hidden = false;
}
