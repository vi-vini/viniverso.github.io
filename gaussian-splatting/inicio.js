const abrir = document.querySelector("#abrir");
const abertura = document.querySelector("#abertura");
const canvas = document.querySelector("#cena");
const controles = document.querySelector("#controles");
const estado = document.querySelector("#estado");
let visor;

function falhar(mensagem) {
  visor?.descartar();
  visor = undefined;
  canvas.hidden = true;
  controles.hidden = true;
  abertura.hidden = false;
  estado.textContent = mensagem;
  abrir.textContent = "Tentar novamente";
  abrir.disabled = false;
}

abrir.addEventListener("click", async () => {
  abrir.disabled = true;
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
