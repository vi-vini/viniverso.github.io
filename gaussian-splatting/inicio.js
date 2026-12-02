import { resolverEstacao } from "./estacoes.js";
import { apartamento, grandCourts, scanDaUrl } from "./scans.js";

const abrir = document.querySelector("#abrir");
const abertura = document.querySelector("#abertura");
const canvas = document.querySelector("#cena");
const controles = document.querySelector("#controles");
const estado = document.querySelector("#estado");
const alternativa = document.querySelector("#formato-alternativo");
const parametros = new URLSearchParams(location.search);
const scan = scanDaUrl(parametros);
const formato = scan.arquivos.sog && parametros.get("formato") === "sog" ? "sog" : "rad";
document.querySelector("#galeria").dataset.scan = scan.id;
document.querySelector("#galeria").setAttribute("aria-label", `Visualizador · ${scan.titulo}`);
canvas.setAttribute("aria-label", `${scan.titulo} em 3D`);

const proximoScan = scan === apartamento ? grandCourts : apartamento;
const linkScan = document.querySelector("#outro-scan");
const enderecoScan = new URL(location.href);
enderecoScan.searchParams.delete("formato");
if (proximoScan === apartamento) enderecoScan.searchParams.delete("scan");
else enderecoScan.searchParams.set("scan", proximoScan.id);
linkScan.href = enderecoScan.href;
linkScan.textContent = `Ver scan · ${proximoScan.titulo}`;

if (scan === grandCourts) {
  document.querySelector("#credito-apartamento").hidden = true;
  document.querySelector("#credito-grand-courts").hidden = false;
  document.querySelector("#titulo-galeria h2").textContent = scan.titulo;
  document.querySelector("#titulo-galeria p").textContent = scan.descricao;
  if (!resolverEstacao(parametros).estacao) {
    document.title = `${scan.titulo} · Scans 3D · Viniverso`;
    document.querySelector("#titulo").textContent = scan.titulo;
    document.querySelector("#descricao").textContent = scan.descricao;
  }
} else {
  const enderecoFormato = new URL(location.href);
  enderecoFormato.searchParams.set("formato", formato === "rad" ? "sog" : "rad");
  alternativa.href = enderecoFormato.href;
  alternativa.textContent = formato === "rad" ? "Usar arquivo SOG (8,4 MB)" : "Usar carregamento progressivo";
  alternativa.hidden = false;
}
let visor;

function falhar(mensagem) {
  visor?.descartar();
  visor = undefined;
  canvas.hidden = true;
  controles.hidden = true;
  abertura.hidden = false;
  estado.textContent = mensagem;
  alternativa.hidden = !scan.arquivos.sog;
  abrir.textContent = "Tentar novamente";
  abrir.disabled = false;
}

abrir.addEventListener("click", async () => {
  abrir.disabled = true;
  alternativa.hidden = true;
  if (!window.WebGL2RenderingContext) {
    falhar("Para abrir este scan, use um navegador com WebGL 2.");
    return;
  }

  performance.mark("scan:pedido");
  estado.textContent = "Carregando o visualizador…";
  try {
    const { criarVisor } = await import("./visor.js");
    canvas.hidden = false;
    visor = criarVisor(canvas, {
      scan, formato,
      progresso: (mensagem) => { estado.textContent = mensagem; },
      pronto: () => {
        abertura.hidden = true;
        controles.hidden = false;
        canvas.focus({ preventScroll: true });
      },
      falhar,
    });
  } catch (erro) {
    console.error(erro);
    falhar("O visualizador não abriu. Confira se o WebGL 2 está disponível e tente novamente.");
  }
});

window.addEventListener("pagehide", (evento) => {
  if (evento.persisted) visor?.pararMovimento();
  else visor?.descartar();
});
