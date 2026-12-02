const abrir = document.querySelector("#abrir");
const abertura = document.querySelector("#abertura");
const canvas = document.querySelector("#cena");
const controles = document.querySelector("#controles");
const estado = document.querySelector("#estado");
const alternativa = document.querySelector("#formato-alternativo");
const endereco = new URL(location.href);
const formato = endereco.searchParams.get("formato") === "sog" ? "sog" : "rad";
endereco.searchParams.set("formato", formato === "rad" ? "sog" : "rad");
alternativa.href = endereco.href;
alternativa.textContent = formato === "rad" ? "Usar arquivo SOG (8,4 MB)" : "Usar carregamento progressivo";
alternativa.hidden = false;
let visor;

function falhar(mensagem) {
  visor?.descartar();
  visor = undefined;
  canvas.hidden = true;
  controles.hidden = true;
  abertura.hidden = false;
  estado.textContent = mensagem;
  alternativa.hidden = false;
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
      formato,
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
  if (!evento.persisted) visor?.descartar();
});
