import { enderecoEstacao, galeriaPiloto, resolverEstacao } from "./estacoes.js";
import { zonaDoPonto } from "./geometria-sala.js";

const formato = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const planta = document.querySelector("#planta");
const botoes = document.querySelector("#botoes-estacoes");
const aviso = document.querySelector("#aviso-sala");
const posicao = document.querySelector("#posicao-estacao");
const obra = document.querySelector("#obra-na-sala");
const abrir = document.querySelector("#abrir-sala");
const estado3d = document.querySelector("#estado-sala");
const canvas = document.querySelector("#cena-sala");
const baseSite = new URL("../", import.meta.url);

function svg(tipo, atributos, texto) {
  const elemento = document.createElementNS("http://www.w3.org/2000/svg", tipo);
  for (const [chave, valor] of Object.entries(atributos)) elemento.setAttribute(chave, valor);
  if (texto) elemento.textContent = texto;
  planta.append(elemento);
  return elemento;
}

function desenharPlanta(sala) {
  const { largura, profundidade, entrada, zonas, estacoes } = sala;
  planta.setAttribute("viewBox", `-.72 -.84 ${largura + 1.44} ${profundidade + 1.68}`);
  for (const { id, titulo, limites: [x, y, fimX, fimY] } of zonas) {
    svg("rect", {
      x, y, width: fimX - x, height: fimY - y, class: "zona-planta", "data-zona": id,
    });
    svg("rect", { x, y, width: fimX - x, height: fimY - y, class: "divisao-planta" });
    svg("text", { x: x + .22, y: y + .43, class: "zona-titulo" }, titulo);
  }

  const fimEntrada = entrada.inicioX + entrada.largura;
  svg("path", { class: "parede-planta", d: `M${entrada.inicioX} ${profundidade}H0V0H${largura}V${profundidade}H${fimEntrada}` });
  svg("text", { x: largura / 2, y: -.28, "text-anchor": "middle", class: "medida-planta" }, `${formato.format(largura)} m`);
  svg("text", {
    x: -.27, y: profundidade / 2, transform: `rotate(-90 -.27 ${profundidade / 2})`,
    "text-anchor": "middle", class: "medida-planta",
  }, `${formato.format(profundidade)} m`);
  svg("text", { x: entrada.inicioX + entrada.largura / 2, y: profundidade + .43, "text-anchor": "middle", class: "medida-planta" }, `${formato.format(entrada.largura)} m`);
  svg("circle", { cx: 0, cy: 0, r: .085, class: "origem-planta" });
  svg("text", { x: .03, y: -.23, class: "medida-planta" }, "0,0");
  svg("text", { x: largura - .25, y: -.23, class: "medida-planta" }, "X");
  svg("text", { x: -.44, y: profundidade - .05, class: "medida-planta" }, "Z");

  return new Map(estacoes.map(({ id, rotulo, azimuteGraus, posicao: [x, , z] }) => {
    const angulo = azimuteGraus * Math.PI / 180;
    svg("line", { x1: x, y1: z, x2: x - .35 * Math.sin(angulo), y2: z - .35 * Math.cos(angulo), class: "estacao-direcao" });
    const ponto = svg("circle", { cx: x, cy: z, r: .17, class: "estacao-ponto", "data-estacao": id });
    svg("text", { x, y: z + .46, "text-anchor": "middle", class: "estacao-rotulo" }, rotulo);
    return [id, ponto];
  }));
}

async function iniciar() {
  const resposta = await fetch(new URL("./dados/sala-piloto.json", import.meta.url));
  if (!resposta.ok) throw new Error("Falha ao carregar a planta");
  const sala = await resposta.json();
  const { estado, estacao } = resolverEstacao(new URLSearchParams(location.search));
  const pontos = desenharPlanta(sala);
  const seletores = new Map();
  const voltar = document.querySelector("#voltar-exposicao");
  const scan = document.querySelector("#scan-apartamento");
  let visor;
  let selecionada;
  const botaoMovimento = document.querySelector("#movimento-sala");
  const estadoMovimento = document.querySelector("#estado-movimento");
  const instrucoesSala = document.querySelector("#instrucoes-sala");

  function informarMovimento({ emUso, orientando, mensagem }) {
    botaoMovimento.textContent = emUso ? "Parar movimento do celular" : "Usar movimento do celular";
    estadoMovimento.textContent = mensagem;
    estadoMovimento.hidden = false;
    instrucoesSala.hidden = orientando;
  }

  function selecionar(id) {
    const ficha = sala.estacoes.find((item) => item.id === id);
    const dadosObra = galeriaPiloto.estacoes.find((item) => item.id === id);
    selecionada = id;
    for (const [estacaoId, botao] of seletores) {
      const ativa = estacaoId === id;
      botao.setAttribute("aria-pressed", String(ativa));
      pontos.get(estacaoId).classList.toggle("selecionada", ativa);
    }
    const [x, , z] = ficha.posicao;
    const zona = zonaDoPonto(sala.zonas, x, z);
    posicao.textContent = `${dadosObra.titulo} · ${zona.titulo} · X ${formato.format(x)} m, Z ${formato.format(z)} m`;
    obra.href = new URL(`#modelo-${dadosObra.modelo}`, baseSite).href;
    obra.hidden = false;
    voltar.href = enderecoEstacao(baseSite, dadosObra).href;
    const linkScan = new URL(voltar.href);
    linkScan.hash = "galeria";
    scan.href = linkScan.href;
    visor?.selecionar(id);
  }

  for (const { id, titulo } of galeriaPiloto.estacoes) {
    if (!pontos.has(id)) continue;
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = titulo;
    botao.setAttribute("aria-pressed", "false");
    botao.addEventListener("click", () => selecionar(id));
    seletores.set(id, botao);
    botoes.append(botao);
  }
  if (estado === "indisponivel") {
    aviso.textContent = "Esta estação não está disponível. Escolha uma das obras da planta.";
    aviso.hidden = false;
  }
  if (estacao && seletores.has(estacao.id)) selecionar(estacao.id);
  else posicao.textContent = "Selecione uma estação para consultar suas coordenadas.";
  planta.removeAttribute("hidden");
  document.querySelector("#dimensoes-sala").textContent =
    `${formato.format(sala.largura)} m × ${formato.format(sala.profundidade)} m · planta fictícia da exposição piloto`;
  estado3d.textContent = "Piso, paredes e pedestais da sala piloto.";
  abrir.disabled = false;

  abrir.addEventListener("click", async () => {
    abrir.disabled = true;
    estado3d.textContent = "Carregando o modelo…";
    try {
      const { criarVisorSala } = await import("./visor-sala.js");
      canvas.hidden = false;
      visor = await criarVisorSala(canvas, sala, informarMovimento);
      if (selecionada) visor.selecionar(selecionada);
      document.querySelector("#painel-abrir-sala").hidden = true;
      document.querySelector("#controles-sala").hidden = false;
      canvas.focus({ preventScroll: true });
    } catch (erro) {
      console.warn(erro);
      canvas.hidden = true;
      estado3d.textContent = "Não foi possível abrir o 3D. A planta continua disponível.";
      abrir.textContent = "Tentar novamente";
      abrir.disabled = false;
    }
  });

  document.querySelector("#reiniciar-sala").addEventListener("click", () => visor?.restaurar());
  botaoMovimento.addEventListener("click", () => visor?.alternarMovimento());
  window.addEventListener("pagehide", (evento) => {
    if (evento.persisted) visor?.pararMovimento();
    else visor?.descartar();
  });
}

iniciar().catch((erro) => {
  console.warn(erro);
  estado3d.textContent = "A planta não carregou. Recarregue a página para tentar novamente.";
});
