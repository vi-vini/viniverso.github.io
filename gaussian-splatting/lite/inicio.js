import { apartamento, grandCourts, scanDaUrl } from "../scans.js";

const selecao = document.querySelector("#scan");
const motor = document.querySelector("#motor");
const abrir = document.querySelector("#abrir");
const reiniciar = document.querySelector("#reiniciar");
const viewport = document.querySelector("#visor");
const abertura = document.querySelector("#abertura");
const estado = document.querySelector("#estado");
const instrucoes = document.querySelector("#instrucoes");
const comparar = document.querySelector("#comparar");
const creditos = {
  [apartamento.id]: document.querySelector("#credito-apartamento"),
  [grandCourts.id]: document.querySelector("#credito-grand-courts"),
};
const modelos = new Map([
  ["apartamento-rad", { scan: apartamento, formato: "rad" }],
  ["apartamento-sog", { scan: apartamento, formato: "sog" }],
  ["grand-courts-rad", { scan: grandCourts, formato: "rad" }],
]);

let visor;
let tentativa;
let descarte = Promise.resolve();

function mostrarModelo({ scan, formato }) {
  viewport.dataset.scan = scan.id;
  viewport.setAttribute("aria-label", `Visualizador · ${scan.titulo}`);
  for (const [id, credito] of Object.entries(creditos)) credito.hidden = id !== scan.id;

  const destino = new URL("../", location.href);
  if (scan === grandCourts) destino.searchParams.set("scan", scan.id);
  if (formato === "sog") destino.searchParams.set("formato", formato);
  comparar.href = destino.href;
}

function descartarVisor() {
  tentativa?.abort();
  tentativa = undefined;
  if (visor) {
    descarte = visor.descartar().catch(console.error);
    visor = undefined;
  }
  return descarte;
}

function falhar(mensagem) {
  void descartarVisor();
  abertura.hidden = false;
  instrucoes.hidden = true;
  abrir.textContent = "Tentar novamente";
  abrir.disabled = false;
  selecao.disabled = motor.disabled = false;
  reiniciar.disabled = true;
  estado.textContent = mensagem;
}

abrir.addEventListener("click", async () => {
  abrir.disabled = true;
  selecao.disabled = motor.disabled = true;
  reiniciar.disabled = true;
  instrucoes.hidden = true;
  abertura.hidden = false;

  const modelo = modelos.get(selecao.value);
  const webgl = motor.value === "webgl";
  const anterior = descartarVisor();
  const atual = new AbortController();
  tentativa = atual;

  mostrarModelo(modelo);
  estado.textContent = "Preparando o visualizador…";
  try {
    await anterior;
    const { criarVisor } = await import("./visor.js");
    const novoVisor = await criarVisor({
      viewport, modelo, webgl, signal: atual.signal,
      progresso: (mensagem) => { estado.textContent = mensagem; },
      falhar,
    });
    if (atual.signal.aborted) {
      await novoVisor.descartar();
      return;
    }
    visor = novoVisor;
    abertura.hidden = true;
    instrucoes.hidden = false;
    reiniciar.disabled = false;
    abrir.textContent = "Carregar scan";
    abrir.disabled = false;
    selecao.disabled = motor.disabled = false;
    estado.textContent = `${modelo.scan.titulo} · ${modelo.formato.toUpperCase()} · ${visor.backend}`;
  } catch (erro) {
    if (atual.signal.aborted) return;
    console.error(erro);
    falhar(erro.message);
  }
});

selecao.addEventListener("change", () => {
  if (!visor && !tentativa) mostrarModelo(modelos.get(selecao.value));
});
reiniciar.addEventListener("click", () => visor?.resetarCamera());
window.addEventListener("pagehide", (evento) => {
  if (!evento.persisted) void descartarVisor();
});

const parametros = new URLSearchParams(location.search);
const scanInicial = scanDaUrl(parametros);
const formatoInicial = scanInicial.arquivos.sog && parametros.get("formato") === "sog" ? "sog" : "rad";
selecao.value = `${scanInicial.id}-${formatoInicial}`;
motor.value = parametros.get("backend") === "webgl" ? "webgl" : "auto";
mostrarModelo(modelos.get(selecao.value));
abrir.disabled = false;
