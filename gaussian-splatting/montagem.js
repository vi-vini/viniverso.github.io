import { exportarCaixaGlb } from "./caixa-galeria.js";
import { formatoMetros as formato } from "./geometria-sala.js";
import { ajustarPonto, catalogoMontagem, criarProjeto, eixosMedidas, lerProjeto, nomesPontos, urlDaVisita } from "./projeto-galeria.js";

const porId = (id) => document.getElementById(id);
const parametros = new URLSearchParams(location.search);
const visita = parametros.get("modo") === "visita";
const painel = document.querySelector(".layout-montagem");
const mensagemProjeto = porId("estado-projeto");
const movimento = porId("movimento-montagem");
const logMovimento = porId("estado-movimento-montagem");
const canvas = porId("cena-montagem");
const vistas = [...document.querySelectorAll("[data-vista]")];
const arquivos = new Map();
const medidasDigitadas = new Set();
let projeto = criarProjeto();
let selecionada;
let captura;
let estimativa;
let eixoDaEscala;
let worker;
let visor;
let vistaAtual = visita ? "entrada" : "montagem";

function aviso(node, mensagem) {
  node.textContent = mensagem;
  node.hidden = !mensagem;
}

function mudarVista(vista) {
  vistaAtual = vista;
  for (const botao of vistas) botao.setAttribute("aria-pressed", String(botao.dataset.vista === vista));
  movimento.hidden = !visor || vista === "montagem";
  visor?.ver(vista);
}

function atualizarVista() {
  const { largura, profundidade, altura } = projeto.sala;
  const unidade = projeto.origem === "estimada" ? "un. da captura" : "m";
  porId("dimensoes-montagem").textContent = `${formato.format(largura)} × ${formato.format(profundidade)} × ${formato.format(altura)} ${unidade}`;
  visor?.atualizar(projeto, arquivos);
}

async function abrirVisor() {
  try {
    const { criarVisorMontagem } = await import("./visor-montagem.js");
    visor = criarVisorMontagem(canvas, {
      informarMovimento({ emUso, mensagem }) {
        movimento.textContent = emUso ? "Parar movimento do celular" : "Usar movimento do celular";
        aviso(logMovimento, mensagem);
      },
      mostrarEstadoObras(mensagens) { aviso(porId("estado-obras-montagem"), mensagens.join(" ")); },
    });
    mudarVista(vistaAtual);
    atualizarVista();
  } catch (erro) {
    aviso(porId("estado-vista"), `A sala 3D não abriu. ${erro.message}`);
  }
}

for (const botao of vistas) botao.addEventListener("click", () => mudarVista(botao.dataset.vista));
movimento.addEventListener("click", () => visor?.alternarMovimento());
window.addEventListener("pagehide", ({ persisted }) => {
  if (persisted) visor?.pararMovimento();
  else {
    worker?.terminate();
    visor?.descartar();
  }
});

function noSvg(nome, atributos, texto) {
  const no = document.createElementNS("http://www.w3.org/2000/svg", nome);
  for (const [chave, valor] of Object.entries(atributos)) no.setAttribute(chave, valor);
  if (texto) no.textContent = texto;
  return no;
}

const obraAtual = () => projeto.obras.find(({ id }) => id === selecionada);
const posicaoEmEdicao = () => {
  const alvo = porId("editar-posicao").value;
  return alvo === "obra" ? obraAtual() : projeto.pontos[alvo];
};

function atualizarPlanta() {
  const planta = porId("planta-montagem");
  const { largura, profundidade } = projeto.sala;
  const escala = Math.max(largura, profundidade);
  const margem = escala * 0.09;
  const raio = escala * 0.022;
  planta.setAttribute("viewBox", `${-margem} ${-margem} ${largura + 2 * margem} ${profundidade + 2 * margem}`);
  planta.replaceChildren(noSvg("rect", {
    width: largura, height: profundidade, fill: "#fffdf9", stroke: "#414440", "stroke-width": escala * 0.006,
  }));
  for (const [id, ponto] of Object.entries(projeto.pontos)) {
    planta.append(noSvg("circle", { cx: ponto.x, cy: ponto.z, r: raio, fill: "#08604f" }),
      noSvg("text", { x: ponto.x + raio * 1.65, y: ponto.z + raio * 0.44, fill: "#0d4639",
        "font-size": escala * 0.035 }, nomesPontos[id]));
  }
  for (const [i, obra] of projeto.obras.entries()) {
    planta.append(noSvg("circle", { cx: obra.x, cy: obra.z, r: raio * 1.12, fill: obra.id === selecionada ? "#795225" : "#b17c3d" }),
      noSvg("text", { x: obra.x, y: obra.z + raio * 0.44, fill: "#fff", "stroke-width": 0,
        "text-anchor": "middle", "font-size": escala * 0.03 }, String(i + 1)));
  }
  const editando = posicaoEmEdicao();
  for (const eixo of ["x", "z"]) {
    const campo = porId(`ponto-${eixo}`);
    campo.disabled = !editando;
    campo.value = editando ? Number(editando[eixo].toFixed(4)) : "";
  }
}

function mostrarEdicao() {
  for (const eixo of eixosMedidas) porId(eixo).value = Number(projeto.sala[eixo].toFixed(4));
  porId("estado-medidas").textContent = {
    exemplo: "Sala de exemplo. Digite as medidas da galeria para começar.",
    estimada: "Dimensões estimadas. Aplique a escala ou informe as três medidas em metros.",
    escalada: "Escala aplicada. Confira outra distância com a trena ou o laser.",
    informada: "Dimensões editadas para a montagem.",
  }[projeto.origem];
  porId("baixar-caixa").disabled = projeto.origem === "estimada";

  const select = porId("obra-selecionada");
  select.replaceChildren(...projeto.obras.map(({ id, nome }, i) => new Option(`${i + 1}. ${nome}`, id)));
  select.value = selecionada ?? "";
  const obra = obraAtual();
  porId("editar-obra").hidden = !obra;
  for (const campo of ["x", "z", "altura", "azimute"]) {
    if (obra) porId(`obra-${campo}`).value = Number(obra[campo].toFixed(4));
  }
  const somenteCatalogo = projeto.obras.every(({ modelo }) => modelo.tipo === "catalogo");
  const podeVisitar = somenteCatalogo && projeto.origem !== "estimada";
  porId("links-visita").hidden = !podeVisitar;
  porId("visita-arquivos").hidden = somenteCatalogo;
  for (const id of Object.keys(nomesPontos)) {
    if (podeVisitar) porId(`visita-${id}`).href = urlDaVisita(projeto, id);
  }
  atualizarPlanta();
  atualizarVista();
}

function substituirSala(nova, origem, proporcional = false) {
  const { sala, pontos, obras } = projeto;
  function reposicionar(ponto) {
    return ajustarPonto({
      x: proporcional ? ponto.x * nova.largura / sala.largura : ponto.x,
      z: proporcional ? ponto.z * nova.profundidade / sala.profundidade : ponto.z,
    }, nova);
  }
  for (const id of Object.keys(pontos)) pontos[id] = reposicionar(pontos[id]);
  for (const obra of obras) Object.assign(obra, reposicionar(obra));
  projeto.sala = nova;
  projeto.origem = origem;
  mostrarEdicao();
}

function pararEstimativa() {
  worker?.terminate();
  worker = undefined;
}

function estimarCaptura() {
  pararEstimativa();
  medidasDigitadas.clear();
  estimativa = undefined;
  eixoDaEscala = undefined;
  porId("calibracao").hidden = true;
  if (!captura) return;
  const estado = porId("estado-captura");
  aviso(estado, "Lendo a captura e estimando as faces da caixa…");
  try {
    const ativo = new Worker(new URL("./estimar-caixa.worker.js", import.meta.url), { type: "module" });
    worker = ativo;
    ativo.addEventListener("message", ({ data: { caixa, erro } }) => {
      if (worker !== ativo) return;
      pararEstimativa();
      if (erro) {
        aviso(estado, erro);
        return;
      }
      estimativa = caixa.medidas;
      substituirSala(estimativa, "estimada", true);
      porId("calibracao").hidden = false;
      porId("estado-calibracao").textContent = "";
      aviso(estado, `Caixa estimada a partir de ${caixa.amostras.toLocaleString("pt-BR")} pontos.`);
    });
    ativo.addEventListener("error", () => {
      if (worker !== ativo) return;
      pararEstimativa();
      aviso(estado, "A leitura falhou. As medidas da sala continuam editáveis.");
    });
    ativo.postMessage({ arquivo: captura, vertical: porId("eixo-captura").value });
  } catch {
    aviso(estado, "Este navegador não abriu o leitor de captura. Você pode informar as medidas.");
  }
}

function baixar(nome, tipo, conteudo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function adicionarObra(nome, modelo) {
  const id = crypto.randomUUID();
  const { largura, profundidade } = projeto.sala;
  projeto.obras.push({ id, nome, modelo, altura: 1.6, x: largura / 2, z: profundidade / 2, azimute: 0 });
  selecionada = id;
}

function ligarEdicao() {
  for (const eixo of eixosMedidas) {
    porId(eixo).addEventListener("change", () => {
      const campo = porId(eixo);
      if (campo.value && campo.checkValidity()) {
        if (worker) {
          pararEstimativa();
          aviso(porId("estado-captura"), "A estimativa foi interrompida ao editar a sala.");
        }
        medidasDigitadas.add(eixo);
        const origem = projeto.origem === "estimada" && medidasDigitadas.size < eixosMedidas.length
          ? "estimada" : "informada";
        substituirSala({ ...projeto.sala, [eixo]: campo.valueAsNumber }, origem);
      } else mostrarEdicao();
    });
  }
  porId("arquivo-captura").addEventListener("change", (evento) => {
    captura = evento.target.files[0];
    evento.target.value = "";
    estimarCaptura();
  });
  porId("eixo-captura").addEventListener("change", estimarCaptura);
  porId("escalar-caixa").addEventListener("click", () => {
    const campo = porId("medida-real");
    if (!estimativa || !campo.value || !campo.reportValidity()) return;
    eixoDaEscala = porId("eixo-referencia").value;
    const escala = campo.valueAsNumber / estimativa[eixoDaEscala];
    substituirSala(Object.fromEntries(eixosMedidas.map((k) => [k, estimativa[k] * escala])), "escalada", true);
    aviso(porId("estado-calibracao"), `Escala aplicada. ${formato.format(escala)} m por unidade da captura.`);
  });
  porId("conferir-medida").addEventListener("click", () => {
    const eixo = porId("eixo-referencia").value;
    const campo = porId("medida-real");
    if (!campo.value || !campo.reportValidity()) return;
    if (projeto.origem === "estimada") {
      aviso(porId("estado-calibracao"), "Aplique a escala em metros antes da conferência.");
    } else if (eixo === eixoDaEscala) {
      aviso(porId("estado-calibracao"), "Use uma medida que ficou fora do ajuste da escala.");
    } else {
      const erro = Math.abs(projeto.sala[eixo] - campo.valueAsNumber) * 100;
      aviso(porId("estado-calibracao"), `Diferença absoluta de ${formato.format(erro)} cm.`);
    }
  });
  porId("adicionar-clara").addEventListener("click", () => {
    adicionarObra(catalogoMontagem.clara.nome, { tipo: "catalogo", id: "clara" });
    mostrarEdicao();
  });
  porId("arquivos-obras").addEventListener("change", (evento) => {
    for (const arquivo of evento.target.files) {
      const anterior = projeto.obras.find(({ modelo }) => modelo.tipo === "arquivo" && modelo.nome === arquivo.name && !arquivos.has(modelo.id));
      if (anterior) {
        arquivos.set(anterior.modelo.id, arquivo);
        selecionada = anterior.id;
      } else {
        const id = crypto.randomUUID();
        arquivos.set(id, arquivo);
        adicionarObra(arquivo.name.replace(/\.glb$/i, ""), { tipo: "arquivo", nome: arquivo.name, id });
      }
    }
    evento.target.value = "";
    mostrarEdicao();
  });
  porId("obra-selecionada").addEventListener("change", (evento) => {
    selecionada = evento.target.value;
    mostrarEdicao();
  });
  for (const campo of ["x", "z", "altura", "azimute"]) {
    porId(`obra-${campo}`).addEventListener("change", ({ target }) => {
      const obra = obraAtual();
      if (obra && target.value && target.checkValidity()) {
        obra[campo] = target.valueAsNumber;
        Object.assign(obra, ajustarPonto(obra, projeto.sala));
      }
      mostrarEdicao();
    });
  }
  porId("remover-obra").addEventListener("click", () => {
    const retirando = obraAtual();
    if (retirando?.modelo.tipo === "arquivo") arquivos.delete(retirando.modelo.id);
    projeto.obras = projeto.obras.filter(({ id }) => id !== selecionada);
    selecionada = projeto.obras[0]?.id;
    mostrarEdicao();
  });
  porId("editar-posicao").addEventListener("change", atualizarPlanta);
  for (const eixo of ["x", "z"]) {
    porId(`ponto-${eixo}`).addEventListener("change", ({ target }) => {
      const ponto = posicaoEmEdicao();
      if (ponto && target.value && target.checkValidity()) {
        Object.assign(ponto, ajustarPonto({ ...ponto, [eixo]: target.valueAsNumber }, projeto.sala));
      }
      mostrarEdicao();
    });
  }
  porId("planta-montagem").addEventListener("click", (evento) => {
    const ponto = posicaoEmEdicao();
    if (!ponto) return;
    const plano = evento.currentTarget.getScreenCTM();
    if (!plano) return;
    const { x, y } = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(plano.inverse());
    Object.assign(ponto, ajustarPonto({ x, z: y }, projeto.sala));
    mostrarEdicao();
  });
  porId("baixar-caixa").addEventListener("click", () => baixar("galeria-simplificada.glb", "model/gltf-binary", exportarCaixaGlb(projeto.sala)));
  porId("baixar-projeto").addEventListener("click", () => baixar("exposicao-viniverso.json", "application/json", JSON.stringify(projeto, null, 2)));
  porId("abrir-projeto").addEventListener("change", async ({ target }) => {
    const arquivo = target.files[0];
    if (!arquivo) return;
    try {
      const carregado = lerProjeto(JSON.parse(await arquivo.text()));
      pararEstimativa();
      arquivos.clear();
      medidasDigitadas.clear();
      captura = undefined;
      estimativa = undefined;
      eixoDaEscala = undefined;
      porId("arquivo-captura").value = "";
      porId("calibracao").hidden = true;
      aviso(porId("estado-captura"), "O arquivo é processado no seu dispositivo.");
      projeto = carregado;
      selecionada = projeto.obras[0]?.id;
      aviso(mensagemProjeto, "Projeto aberto.");
      mostrarEdicao();
    } catch (erro) {
      aviso(mensagemProjeto, erro.message);
    } finally {
      target.value = "";
    }
  });
}

if (visita) {
  painel.dataset.visita = "";
  porId("edicao-montagem").hidden = true;
  porId("painel-planta").hidden = true;
  porId("titulo-montagem").textContent = "Exposição virtual";
  porId("descricao-montagem").textContent = "Escolha um ponto da galeria para ver as obras daquela posição.";
  porId("voltar").href = "./montagem.html";
  porId("voltar").textContent = "Montar exposição";
  document.title = "Exposição virtual · Viniverso";
  vistas[0].hidden = true;
  const ponto = parametros.get("ponto");
  if (Object.hasOwn(nomesPontos, ponto)) vistaAtual = ponto;
  try {
    projeto = lerProjeto(JSON.parse(decodeURIComponent(location.hash.slice(1))));
    atualizarVista();
    void abrirVisor();
  } catch {
    painel.hidden = true;
    aviso(mensagemProjeto, "Abra um link de visita gerado na montagem da exposição.");
  }
} else {
  ligarEdicao();
  mostrarEdicao();
  void abrirVisor();
}
