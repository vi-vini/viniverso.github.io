// Som da abertura: o ambiente do jogo ao fundo, o tema de cada personagem na escolha e toques curtos
// de interface. Os clipes são os do próprio jogo (extraídos da build). Tudo passa pelo contexto único
// de base.js, então o volume de Opções e o botão de mudo valem aqui e depois dentro do jogo.
const S = window.__metaversoSom;

const ARQUIVOS = {
  ambiente: "abertura/som/ambiente.m4a",
  1: "abertura/som/plume.m4a",
  2: "abertura/som/golem.m4a",
  3: "abertura/som/ojidu.m4a",
  4: "abertura/som/scorch.m4a",
};
// níveis para os clipes soarem parecidos (medidos: o do Golem é uns 10 dB mais alto que o da Scorch)
const NIVEL = { ambiente: 0.95, 1: 0.6, 2: 0.4, 3: 0.72, 4: 1.0 };

let ctx = null, barramento = null, ruido = null;
const buffers = new Map(), pedidos = new Map();
let faixa = null, desejada = null, encerrado = false;

function preparar() {
  if (ctx) return true;
  if (!S || !S.contexto || encerrado) return false;
  ctx = S.contexto;
  barramento = ctx.createGain();
  barramento.gain.value = 0.9;
  barramento.connect(ctx.destination);
  // ruído curto para o sopro de troca de personagem
  ruido = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.5), ctx.sampleRate);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return true;
}
// com o contexto ainda suspenso o toque fica agendado e sai assim que o áudio liberar;
// o de passar o mouse só toca com áudio já rodando, para não acumular
const ativo = (exigeRodando) => preparar() && !encerrado && (exigeRodando ? ctx.state === "running" : ctx.state !== "closed");

function carregar(chave) {
  if (buffers.has(chave)) return Promise.resolve(buffers.get(chave));
  if (!pedidos.has(chave)) {
    pedidos.set(chave, fetch(ARQUIVOS[chave])
      .then((r) => r.arrayBuffer())
      .then((dados) => new Promise((ok, erro) => ctx.decodeAudioData(dados, ok, erro)))
      .then((b) => { if (!encerrado) buffers.set(chave, b); return b; })
      .catch(() => null));
  }
  return pedidos.get(chave);
}

function apagar(f, fade) {
  if (!f) return;
  const t = ctx.currentTime;
  f.ganho.gain.cancelScheduledValues(t);
  f.ganho.gain.setValueAtTime(f.ganho.gain.value, t);
  f.ganho.gain.linearRampToValueAtTime(0, t + fade);
  try { f.fonte.stop(t + fade + 0.05); } catch (e) {}
}

// troca a faixa de fundo com fusão; chamadas seguidas só tocam a última
export async function tocar(chave, fade = 1.4) {
  desejada = chave;
  if (!preparar()) return;
  if (faixa && faixa.chave === chave) return;
  const buffer = await carregar(chave);
  if (!buffer || desejada !== chave || encerrado || (faixa && faixa.chave === chave)) return;
  const agora = ctx.currentTime;
  apagar(faixa, fade);
  const fonte = ctx.createBufferSource();
  fonte.buffer = buffer; fonte.loop = true;
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(0, agora);
  ganho.gain.linearRampToValueAtTime(NIVEL[chave] ?? 0.8, agora + fade);
  fonte.connect(ganho).connect(barramento);
  fonte.start(agora);
  faixa = { chave, fonte, ganho };
}
// adianta o download do clipe sem tocar
export function preCarregar(chave) { if (preparar()) carregar(chave); }

// ---------- toques de interface (sintetizados, sem arquivo) ----------
function tom(freq, dur, { tipo = "sine", vol = 0.05, ataque = 0.004, ate = null, atraso = 0, exigeRodando = false } = {}) {
  if (!ativo(exigeRodando)) return;
  const t = ctx.currentTime + atraso;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(barramento);
  o.start(t); o.stop(t + dur + 0.02);
}
function sopro(dur, vol, de, ate) {
  if (!ativo()) return;
  const t = ctx.currentTime;
  const f = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), g = ctx.createGain();
  f.buffer = ruido;
  filtro.type = "bandpass"; filtro.Q.value = 1.4;
  filtro.frequency.setValueAtTime(de, t); filtro.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.35);
  g.gain.linearRampToValueAtTime(0, t + dur);
  f.connect(filtro).connect(g).connect(barramento);
  f.start(t); f.stop(t + dur + 0.02);
}
function sino(notas, vol, intervalo = 0.07) {
  notas.forEach((n, i) => {
    tom(n, 1.3, { vol, ataque: 0.006, atraso: i * intervalo });
    tom(n * 2.01, 0.5, { vol: vol * 0.25, ataque: 0.004, atraso: i * intervalo });
  });
}
export const efeito = {
  passar: () => tom(1500, 0.06, { vol: 0.012, exigeRodando: true }),
  apertar: () => tom(620, 0.14, { tipo: "triangle", vol: 0.05, ate: 420 }),
  trocar: () => sopro(0.34, 0.06, 500, 2200),
  escolher: () => sino([659.25, 987.77], 0.05),
  comecar: () => sino([523.25, 783.99, 1046.5], 0.045, 0.09),
};

// ao entrar no jogo: some com a abertura e libera os clipes da memória; o contexto continua para o Unity
export function encerrar(fade = 2) {
  desejada = null;
  if (!ctx) { encerrado = true; return; }
  const t = ctx.currentTime;
  barramento.gain.cancelScheduledValues(t);
  barramento.gain.setValueAtTime(barramento.gain.value, t);
  barramento.gain.linearRampToValueAtTime(0, t + fade);
  encerrado = true;
  setTimeout(() => {
    try { faixa && faixa.fonte.stop(); } catch (e) {}
    try { barramento.disconnect(); } catch (e) {}
    faixa = null; buffers.clear(); pedidos.clear(); ruido = null;
  }, fade * 1000 + 300);
}

// ---------- botão de som ----------
const ICONES = {
  liberar: '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6" opacity=".45"/><path d="M18 6.8a7.5 7.5 0 0 1 0 10.4" opacity=".25"/>',
  ligado: '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path d="M18 6.8a7.5 7.5 0 0 1 0 10.4"/>',
  mudo: '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
};
export function criarBotao(pai, aoLiberar) {
  if (!S) return null;
  const b = document.createElement("button");
  b.className = "botao-som";
  let estavaLiberado = false;
  const atualizar = () => {
    const modo = !S.liberado ? "liberar" : S.mudo ? "mudo" : "ligado";
    b.dataset.modo = modo;
    const rotulo = modo === "liberar" ? "Ativar som" : modo === "mudo" ? "Ligar som" : "Desligar som";
    b.setAttribute("aria-label", rotulo);
    b.title = rotulo;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONES[modo]}</svg>`;
  };
  // o mesmo toque que libera o som não deve desligá-lo em seguida
  b.addEventListener("pointerdown", () => { estavaLiberado = S.liberado; });
  b.addEventListener("keydown", () => { estavaLiberado = S.liberado; });
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!estavaLiberado && !S.liberado) { S.destravar(); S.mudo = false; }
    else if (!estavaLiberado) S.mudo = false;
    else S.mudo = !S.mudo;
    estavaLiberado = S.liberado;
    atualizar();
  });
  let avisado = false;
  S.aoMudar(() => {
    atualizar();
    if (S.liberado && !avisado) { avisado = true; aoLiberar && aoLiberar(); }
  });
  atualizar();
  pai.append(b);
  if (S.liberado) { avisado = true; aoLiberar && aoLiberar(); }
  return b;
}

// para testes: o que está tocando agora
export function info() {
  return { faixa: faixa ? faixa.chave : null, carregados: [...buffers.keys()], encerrado, contexto: ctx ? ctx.state : null };
}
