import { enderecoEstacao, galeriaPiloto, resolverEstacao } from "./estacoes.js";
import { formatoMetros as formato, zonaDoPonto } from "./geometria-sala.js";
import { desenharPlanta } from "./planta-sala.js";
import { iniciarCirculacao } from "./circulacao-sala.js";

const planta = document.querySelector("#planta");
const botoes = document.querySelector("#botoes-estacoes");
const aviso = document.querySelector("#aviso-sala");
const posicao = document.querySelector("#posicao-estacao");
const obra = document.querySelector("#obra-na-sala");
const abrir = document.querySelector("#abrir-sala");
const estado3d = document.querySelector("#estado-sala");
const canvas = document.querySelector("#cena-sala");
const baseSite = new URL("../", import.meta.url);
const urlModelo = new URL("./dados/sala-piloto.glb", import.meta.url);

async function baixarModelo() {
  const resposta = await fetch(urlModelo);
  if (!resposta.ok) throw new Error("Falha ao carregar o GLB");
  return { dados: await resposta.arrayBuffer(), base: new URL(".", urlModelo).href };
}

async function iniciar() {
  const resposta = await fetch(new URL("./dados/sala-piloto.json", import.meta.url));
  if (!resposta.ok) throw new Error("Falha ao carregar a planta");
  const sala = await resposta.json();
  const { estado, estacao } = resolverEstacao(new URLSearchParams(location.search));
  const { pontos } = desenharPlanta(planta, sala);
  const seletores = new Map();
  const voltar = document.querySelector("#voltar-exposicao");
  const scan = document.querySelector("#scan-galeria");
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
    linkScan.searchParams.set("scan", "grand-courts");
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
  iniciarCirculacao(document.querySelector("#circulacao"), sala);

  abrir.addEventListener("click", async () => {
    abrir.disabled = true;
    estado3d.textContent = "Carregando o modelo…";
    try {
      const [modelo, { criarVisorSala }] = await Promise.all([baixarModelo(), import("./visor-sala.js")]);
      canvas.hidden = false;
      visor = await criarVisorSala(canvas, sala, modelo, informarMovimento);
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
