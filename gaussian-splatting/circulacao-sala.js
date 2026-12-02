import { criarContagemSimulada } from "./contagem-simulada.js";
import { desenharPlanta } from "./planta-sala.js";

const INTERVALO_MS = 650;
const TRAJETOS = new Map([
  ["completo", { tipo: "presencial-simulada", pontos: [[4, 5.5], [4.2, 5.4], [1.5, 1.6], [1.8, 1.7], [6.5, 1.6], [6, 5.2]] }],
  ["lacuna", { tipo: "presencial-simulada", pontos: [[4, 5.5], [1.5, 1.6], null, [1.8, 1.7], null, [6.5, 1.6], [6, 5.2]] }],
  ["remoto", { tipo: "remota", pontos: [] }],
]);

export function iniciarCirculacao(painel, sala) {
  const planta = painel.querySelector("#planta-circulacao");
  const tabela = painel.querySelector("#passagens-circulacao");
  const estado = painel.querySelector("#estado-circulacao");
  const percurso = painel.querySelector("#percurso-simulado");
  const iniciar = painel.querySelector("#iniciar-circulacao");
  const recusar = painel.querySelector("#recusar-circulacao");
  const parar = painel.querySelector("#parar-circulacao");
  const limpar = painel.querySelector("#limpar-circulacao");
  const { areas } = desenharPlanta(planta, sala, { mostrarEstacoes: false });
  const contagem = criarContagemSimulada(sala.zonas);
  const nomes = new Map(sala.zonas.map(({ id, titulo }) => [id, titulo]));
  let sessao;
  let temporizador;

  function informar(mensagem) {
    if (estado.textContent !== mensagem) estado.textContent = mensagem;
  }

  function renderizar() {
    const { visitas, passagens } = contagem.resumo();
    const descricao = [];
    for (const [id, total] of visitas) {
      const { area, rotulo } = areas.get(id);
      area.dataset.visitas = total;
      area.dataset.intensidade = Math.min(3, total);
      rotulo.textContent = `${nomes.get(id)} · ${total}`;
      descricao.push(`${nomes.get(id)}, ${total}`);
    }
    planta.setAttribute("aria-label", `Entradas simuladas por zona. ${descricao.join(". ")}.`);

    const linhas = passagens.map(({ origem, destino, total }) => {
      const linha = document.createElement("tr");
      linha.dataset.origem = origem;
      linha.dataset.destino = destino;
      for (const valor of [nomes.get(origem), nomes.get(destino), total]) linha.insertCell().textContent = valor;
      return linha;
    });
    if (!linhas.length) {
      const linha = document.createElement("tr");
      const celula = linha.insertCell();
      celula.colSpan = 3;
      celula.textContent = "Ainda sem passagens registradas.";
      linhas.push(linha);
    }
    tabela.replaceChildren(...linhas);
    limpar.disabled = Boolean(sessao) || !Array.from(visitas.values()).some((total) => total > 0);
  }

  function atualizarControles() {
    const emCurso = Boolean(sessao);
    percurso.disabled = emCurso;
    iniciar.disabled = emCurso;
    recusar.disabled = emCurso;
    parar.disabled = !emCurso;
  }

  function finalizar(mensagem) {
    if (!sessao) return;
    clearTimeout(temporizador);
    sessao = undefined;
    contagem.encerrar();
    atualizarControles();
    renderizar();
    informar(mensagem);
  }

  function verificarVisibilidade() {
    if (document.hidden) finalizar("Contagem interrompida ao ocultar a página.");
    else if (!painel.open) finalizar("Contagem interrompida ao fechar o painel.");
    return Boolean(sessao);
  }

  function simular(autorizado) {
    if (sessao) return;
    const trajeto = TRAJETOS.get(percurso.value);
    if (!trajeto) return;
    const id = contagem.iniciar({ autorizado, tipo: trajeto.tipo });
    if (!id) {
      informar(autorizado ? "Visita remota. O mapa só conta percursos presenciais simulados." : "Contagem recusada. Nenhuma passagem adicionada.");
      return;
    }

    sessao = id;
    atualizarControles();
    limpar.disabled = true;
    let indice = 0;
    function avancar() {
      if (sessao !== id || !verificarVisibilidade()) return;
      if (indice === trajeto.pontos.length) {
        finalizar("Simulação concluída.");
        return;
      }
      const { zona, mudou } = contagem.registrar(id, trajeto.pontos[indice]);
      indice += 1;
      if (mudou) renderizar();
      informar(zona ? `Simulação em curso · ${zona.titulo}` : "Posição desconhecida. Passagem em pausa.");
      temporizador = setTimeout(avancar, INTERVALO_MS);
    }
    avancar();
  }

  iniciar.addEventListener("click", () => simular(true));
  recusar.addEventListener("click", () => simular(false));
  parar.addEventListener("click", () => finalizar("Contagem interrompida."));
  limpar.addEventListener("click", () => {
    contagem.limpar();
    renderizar();
    informar("Contagens limpas.");
  });
  painel.addEventListener("toggle", verificarVisibilidade);
  document.addEventListener("visibilitychange", verificarVisibilidade);
  window.addEventListener("pagehide", () => finalizar("Contagem interrompida ao sair da página."));
  renderizar();
  painel.hidden = false;
}
