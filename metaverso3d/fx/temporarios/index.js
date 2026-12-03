import { Group, Vector2 } from "three";
import { particulas } from "./particulas.js";
import { fisica } from "./fisica.js";
import { espaco } from "./espaco.js";
import { lentes } from "./lentes.js";
import { revelacao } from "./revelacao.js";

const oficina = [
  { id: "escultura-em-suspensao", nome: "Escultura em suspensão", descricao: "Observe as peças da Clara Camarão se afastarem e voltarem ao lugar.", duracao: 9, tipo: "pecas" },
  { id: "pintura-efemera", nome: "Pintura efêmera", descricao: "Pinte a Clara Camarão por um instante. Ao terminar, a pintura anterior reaparece.", duracao: 20, tipo: "pintura" },
].map(def => ({ ...def, criar: ({ estacao }) => ({ encerrar: estacao.iniciarTemporario(def.tipo) }) }));

const grupos = [
  ["Luz e partículas", particulas], ["Movimento e física", fisica],
  ["Espaço e formas", espaco], ["Lentes e composição", [revelacao, ...lentes]], ["Clara Camarão", oficina],
];

function liberar(grupo) {
  const geometrias = new Set(), materiais = new Set(), texturas = new Set();
  grupo.removeFromParent();
  grupo.traverse(objeto => {
    if (objeto.geometry && !objeto.isSprite) geometrias.add(objeto.geometry);
    if (objeto.isInstancedMesh) objeto.dispose();
    for (const material of [].concat(objeto.material || [])) {
      materiais.add(material);
      if (material.map) texturas.add(material.map);
    }
  });
  for (const textura of texturas) textura.dispose();
  for (const material of materiais) material.dispose();
  for (const geometria of geometrias) geometria.dispose();
  grupo.clear();
}

export function criarTemporarios({
  cena, camera, jogador, tela, hud, toque, pontoChao, visivelDaCamera, estacao, inicial,
  menu = false, acionarProximo, ignorarPonteiro,
}) {
  const painel = document.createElement("section");
  painel.id = "temporarios-painel";
  painel.hidden = true;
  painel.setAttribute("aria-label", "Mecânicas temporárias");
  painel.innerHTML = `
    <label for="temporarios-escolha">Mecânica temporária</label>
    <div class="temporarios-controles">
      <select id="temporarios-escolha"></select>
      <button class="pilula" type="button" id="temporarios-ativar">Ativar</button>
    </div>
    <p id="temporarios-descricao"></p>
    <progress id="temporarios-tempo" hidden max="100" value="0" aria-label="Tempo restante"></progress>
    <p id="temporarios-estado" role="status"></p>`;
  const selecionar = painel.querySelector("select");
  const botao = painel.querySelector("button");
  const descricao = painel.querySelector("#temporarios-descricao");
  const rotulo = painel.querySelector("label");
  const barra = painel.querySelector("progress");
  const estado = painel.querySelector("#temporarios-estado");
  const catalogo = grupos.flatMap(([, lista]) => lista).filter(def => !def.tipo || estacao?.aceitaTemporario(def.tipo));
  const definicoes = new Map(catalogo.map(def => [def.id, def]));
  hud.append(painel);

  const entrada = new Vector2();
  const painelLivre = menu || definicoes.has(inicial);
  let emJogo = false;
  let acesso = null;
  let atual = null;
  let pontos = 0;

  function montarOpcoes(preferencia) {
    selecionar.replaceChildren();
    for (const [nome, lista] of grupos) {
      const opcoes = document.createElement("optgroup");
      opcoes.label = nome;
      for (const def of lista) {
        if (definicoes.has(def.id) && (!acesso || acesso.modos.includes(def.id))) opcoes.append(new Option(def.nome, def.id));
      }
      if (opcoes.childElementCount) selecionar.append(opcoes);
    }
    if (Array.from(selecionar.options).some(opcao => opcao.value === preferencia)) selecionar.value = preferencia;
    rotulo.textContent = acesso?.nome ?? "Mecânica temporária";
    explicar();
  }

  function explicar() {
    const def = definicoes.get(selecionar.value);
    descricao.textContent = def.descricao + " " + def.duracao + " s.";
  }
  montarOpcoes(inicial);

  function atualizarPainel() {
    painel.hidden = !emJogo || !(painelLivre || acesso || atual);
  }

  function apontar(e) {
    if (ignorarPonteiro?.(e)) return;
    const ret = tela.getBoundingClientRect();
    entrada.set(2 * (e.clientX - ret.left) / ret.width - 1, 1 - 2 * (e.clientY - ret.top) / ret.height).clampScalar(-1, 1);
  }
  tela.addEventListener("pointerdown", apontar, { passive: true });
  tela.addEventListener("pointermove", apontar, { passive: true });

  function encerrar(mensagem = "") {
    if (!atual) return;
    const sessao = atual;
    atual = null;
    try {
      sessao.efeito?.encerrar?.();
    } finally {
      liberar(sessao.grupo);
      barra.hidden = true;
      botao.textContent = "Ativar";
      botao.setAttribute("aria-pressed", "false");
      estado.textContent = mensagem + (pontos ? " Pontos: " + pontos : "");
      atualizarPainel();
    }
  }

  function ativar(id = selecionar.value) {
    const def = definicoes.get(id);
    if (!def || !emJogo) return false;
    encerrar();
    if (acesso && !acesso.modos.includes(id)) {
      acesso = null;
      montarOpcoes(id);
    }
    selecionar.value = id;
    explicar();
    entrada.set(0, 0);
    pontos = 0;
    const grupo = new Group();
    grupo.name = "Mecânica temporária: " + def.id;
    cena.add(grupo);
    const sessao = { def, grupo, inicio: performance.now(), efeito: null };
    atual = sessao;
    try {
      sessao.efeito = def.criar({
        grupo, cena, camera, jogador, tela, toque, pontoChao, visivelDaCamera, estacao,
        registrarAcerto(n = 1) {
          if (atual !== sessao) return;
          pontos += n;
          estado.textContent = "Pontos: " + pontos;
        },
      });
    } catch (erro) {
      encerrar("Não foi possível iniciar esta mecânica.");
      console.warn("mecânica temporária", erro);
      return false;
    }
    barra.hidden = false;
    barra.value = 100;
    botao.textContent = "Encerrar";
    botao.setAttribute("aria-pressed", "true");
    estado.textContent = "Em curso";
    atualizarPainel();
    return true;
  }

  function ativarAcesso(posto) {
    if (!emJogo || !posto.aoAlcance()) return false;
    const escolhido = acesso === posto ? selecionar.value : posto.modos.find(id => definicoes.has(id));
    if (!escolhido) return false;
    acesso = posto;
    montarOpcoes(escolhido);
    return ativar(escolhido);
  }

  function alternar() {
    if (atual) encerrar("Encerrada.");
    else if (painelLivre || acesso?.aoAlcance()) ativar();
  }

  botao.addEventListener("click", alternar);
  selecionar.addEventListener("change", () => {
    encerrar();
    estado.textContent = "";
    explicar();
  });
  addEventListener("keydown", e => {
    if (!emJogo || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === "Escape" && atual) encerrar("Encerrada.");
    if (e.code !== "KeyE" || ["SELECT", "INPUT", "TEXTAREA"].includes(e.target?.tagName) || e.target?.isContentEditable) return;
    if (atual) encerrar("Encerrada.");
    else if (painelLivre && !acesso) ativar();
    else acionarProximo?.();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) encerrar("Encerrada."); });

  return {
    catalogo: catalogo.map(({ id, nome, descricao, duracao }) => ({ id, nome, descricao, duracao })),
    get ativo() { return atual?.def.id ?? null; },
    get grupoAtivo() { return atual?.grupo ?? null; },
    get movimento() { return atual?.def.movimento; },
    ativar,
    ativarAcesso,
    encerrar,
    mostrar(visivel) {
      emJogo = visivel;
      if (!visivel) {
        encerrar();
        acesso = null;
        montarOpcoes(inicial);
      }
      atualizarPainel();
    },
    atualizar(dt) {
      if (!atual) {
        if (acesso && !acesso.aoAlcance()) {
          acesso = null;
          montarOpcoes(inicial);
          atualizarPainel();
        }
        return;
      }
      const tempo = (performance.now() - atual.inicio) / 1000;
      const progresso = tempo / atual.def.duracao;
      if (progresso >= 1) {
        encerrar("Tempo encerrado.");
        return;
      }
      barra.value = Math.ceil(100 * (1 - progresso));
      atual.efeito?.atualizar?.({ dt, tempo, progresso, entrada });
    },
  };
}
