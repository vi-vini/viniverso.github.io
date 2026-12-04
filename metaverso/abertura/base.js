// Roda antes do Unity. Quatro coisas:
// 1. Escolhe a versão dos dados: a original no computador, a leve no celular (texturas ASTC etc.).
// 2. Junta as partes dos dados num só fluxo, sem cópias extras na memória.
// 3. No celular, baixa o mundo durante a abertura e guarda as partes fora da página (Blob); o Unity
//    só começa quando a pessoa aperta Jogar, depois de a cena 3D da abertura ser apagada, para
//    os dois nunca ocuparem a memória do iPhone ao mesmo tempo.
// 4. Um único contexto de áudio, volume geral e mudo (o Unity reaproveita o som já liberado).
(function () {
  const celular = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  window.__metaversoCelular = celular;

  // ---------- dados do mundo ----------
  // Duas versões, geradas da build original por ferramentas/gerar.py; as duas jogam sozinhas (sem Photon).
  // ?dados=celular ou ?dados=pc força uma delas em qualquer aparelho.
  const DADOS = {
    "BuildGORN-pc.data": { partes: 7, total: 175841530 },
    "BuildGORN-celular.data": { partes: 5, total: 113297321 },
  };
  const busca = new URLSearchParams(location.search);
  const pedido = busca.get("dados");
  // ferramentas/loop.py testa versões novas com ?dados=teste&partes=N&total=BYTES
  if (pedido === "teste" && busca.get("partes") && busca.get("total")) DADOS["BuildGORN-teste.data"] = { partes: +busca.get("partes"), total: +busca.get("total") };
  const escolha = DADOS["BuildGORN-" + pedido + ".data"] ? pedido : (celular ? "celular" : "pc");
  const ARQUIVO = "BuildGORN-" + escolha + ".data";
  window.__metaversoDados = ARQUIVO;

  const original = window.fetch.bind(window);
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  window.__mundoBaixado = 0;
  const contar = (n) => { window.__mundoBaixado = Math.min(1, window.__mundoBaixado + n / DADOS[ARQUIVO].total); };

  // lê uma parte em blocos; se a rede cair no meio, retoma do byte em que parou (Range)
  async function* blocosDaParte(endereco) {
    let lidos = 0, falhas = 0;
    for (;;) {
      try {
        const r = await original(endereco, lidos ? { headers: { Range: "bytes=" + lidos + "-" } } : {});
        if (!r.ok) throw new Error(endereco + ": HTTP " + r.status);
        let pular = lidos && r.status === 200 ? lidos : 0; // servidor ignorou o Range
        const leitor = r.body.getReader();
        for (;;) {
          const { done, value } = await leitor.read();
          if (done) return;
          let bloco = value;
          if (pular) { const k = Math.min(pular, bloco.length); pular -= k; bloco = bloco.subarray(k); if (!bloco.length) continue; }
          lidos += bloco.length; falhas = 0;
          yield bloco;
        }
      } catch (erro) {
        if (++falhas > 5) throw erro;
        await espera(1200 * falhas);
      }
    }
  }

  // celular: as partes já baixadas ficam em Blobs até o Unity pedir
  const guardadas = []; // promessas de Blob, uma por parte
  let preBaixando = false;
  window.__metaversoPreBaixar = function () {
    if (preBaixando || !celular) return;
    preBaixando = true;
    const { partes } = DADOS[ARQUIVO];
    let cadeia = Promise.resolve();
    for (let i = 1; i <= partes; i++) {
      cadeia = cadeia.then(async () => {
        const blocos = [];
        for await (const b of blocosDaParte("Build/" + ARQUIVO + ".part" + i)) { blocos.push(b); contar(b.length); }
        return new Blob(blocos);
      });
      guardadas.push(cadeia);
      cadeia = cadeia.catch(() => null);
    }
    // o código do jogo (28 MB) também vem antes, para o cache do navegador
    original("Build/BuildGORN.wasm").then(async (r) => { const l = r.body.getReader(); while (!(await l.read()).done); }).catch(() => {});
  };

  window.fetch = function (url, opcoes) {
    const endereco = typeof url === "string" ? url : url.url;
    const achado = /(BuildGORN(?:-[a-z]+)?\.data)(\?|$)/.exec(endereco);
    if (!achado || !DADOS[achado[1]]) return original(url, opcoes);
    const arquivo = achado[1], { partes, total } = DADOS[arquivo];

    let parte = 0, fonte = null;
    async function proximaFonte() {
      parte++;
      const guardada = arquivo === ARQUIVO && guardadas[parte - 1];
      if (guardada) {
        const blob = await guardada.catch(() => null);
        guardadas[parte - 1] = null; // solta o Blob assim que o Unity copiar
        if (blob) {
          const leitor = blob.stream().getReader();
          return (async function* () { for (;;) { const { done, value } = await leitor.read(); if (done) return; yield value; } })();
        }
      }
      return (async function* () { for await (const b of blocosDaParte(endereco.replace(arquivo, arquivo + ".part" + parte))) { contar(b.length); yield b; } })();
    }
    const corpo = new ReadableStream({
      async pull(controle) {
        for (;;) {
          if (!fonte) {
            if (parte >= partes) { controle.close(); return; }
            fonte = await proximaFonte();
          }
          const { done, value } = await fonte.next();
          if (done) { fonte = null; continue; }
          controle.enqueue(value);
          return;
        }
      },
    });
    return Promise.resolve(new Response(corpo, { status: 200, headers: { "Content-Type": "application/octet-stream", "Content-Length": String(total) } }));
  };

  // ---------- áudio ----------
  const Base = window.AudioContext || window.webkitAudioContext;
  let volume = 1, mudo = false;
  try {
    const v = parseFloat(localStorage.getItem("metaverso.volume"));
    if (!isNaN(v)) volume = v;
    mudo = localStorage.getItem("metaverso.mudo") === "1";
  } catch (e) {}
  let unico = null, liberado = false;
  const nivel = () => (mudo ? 0 : volume);

  // A galeria carrega 26 sons e o Unity guarda todos já decodificados: ~950 s de áudio,
  // uns 330 MB em estéreo 44–48 kHz, sozinhos perto do limite de memória de uma aba no iPhone.
  // No celular cada som é decodificado em 24 kHz e misturado para mono (~80 MB), um de cada vez
  // para não juntar vários na memória ao mesmo tempo. No computador nada muda.
  const TAXA_CELULAR = 24000;
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let filaDecodificacao = Promise.resolve();
  const decodificados = { n: 0, mb: 0 }; // para conferir a memória dos sons
  function decodificarLeve(ctx, dados) {
    const off = new Offline(1, 1, TAXA_CELULAR);
    return new Promise((ok, erro) => off.decodeAudioData(dados, ok, erro)).then((b) => {
      if (b.numberOfChannels === 1) return b;
      const n = b.length, mono = ctx.createBuffer(1, n, b.sampleRate), saida = mono.getChannelData(0);
      const e = b.getChannelData(0), d = b.getChannelData(1);
      for (let i = 0; i < n; i++) saida[i] = (e[i] + d[i]) * 0.5;
      return mono;
    });
  }

  if (Base) {
    class ContextoUnico extends Base {
      constructor(...args) {
        if (unico && unico.state !== "closed") {
          // O Unity só toca depois de ver o contexto mudar para "running". Se ele já está rodando
          // (destravado pela abertura), avisamos o Unity como se tivesse acabado de mudar.
          const c = unico;
          setTimeout(() => {
            if (c.state === "running" && typeof c.onstatechange === "function") c.onstatechange(new Event("statechange"));
          }, 0);
          return c;
        }
        super(...args);
        this.__geral = Base.prototype.createGain.call(this);
        this.__geral.gain.value = nivel();
        this.__geral.connect(super.destination);
        unico = this;
        // addEventListener, e não onstatechange: o Unity usa a propriedade para ele
        this.addEventListener("statechange", () => {
          if (this.state === "running" && !liberado) { liberado = true; for (const f of ouvintes) f(); }
        });
      }
      get destination() { return this.__geral || super.destination; }
      decodeAudioData(dados, ok, erro) {
        const contar = (buf) => { if (buf) { decodificados.n++; decodificados.mb += (buf.length * buf.numberOfChannels * 4) / 1048576; } return buf; };
        if (!celular || !Offline) return super.decodeAudioData(dados, ok && ((buf) => ok(contar(buf))), erro);
        const tarefa = filaDecodificacao.then(() => decodificarLeve(this, dados)).then(contar);
        filaDecodificacao = tarefa.catch(() => {});
        return tarefa.then(
          (b) => { if (ok) ok(b); return b; },
          (e) => { if (erro) { erro(e); return null; } throw e; }
        );
      }
    }
    window.AudioContext = ContextoUnico;
    if (window.webkitAudioContext) window.webkitAudioContext = ContextoUnico;
  }

  const ouvintes = [];
  function aplicarNivel() {
    if (unico && unico.__geral) unico.__geral.gain.setTargetAtTime(nivel(), unico.currentTime, 0.06);
  }
  window.__metaversoSom = {
    get contexto() { return unico; },
    decodificados,
    get liberado() { return liberado; },
    get mudo() { return mudo; },
    set mudo(m) {
      mudo = !!m; aplicarNivel();
      try { localStorage.setItem("metaverso.mudo", mudo ? "1" : "0"); } catch (e) {}
      for (const f of ouvintes) f();
    },
    aoMudar(f) { ouvintes.push(f); },
    // chamar dentro de um toque/clique: cria o contexto se preciso e o põe para tocar
    destravar() {
      if (!Base) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} // toca mesmo com o iPhone no silencioso
      if (!unico) new window.AudioContext();
      if (unico.state !== "running") {
        unico.resume().catch(() => {});
        // um quadro de silêncio dentro do gesto: o jeito garantido de liberar o áudio no iOS
        const b = unico.createBuffer(1, 1, unico.sampleRate), s = unico.createBufferSource();
        s.buffer = b; s.connect(unico.destination); s.start(0);
      } else if (!liberado) { liberado = true; for (const f of ouvintes) f(); }
      return unico;
    },
  };
  window.__metaversoVolume = {
    get valor() { return volume; },
    set valor(v) {
      volume = Math.max(0, Math.min(1, v));
      if (volume > 0 && mudo) { mudo = false; try { localStorage.setItem("metaverso.mudo", "0"); } catch (e) {} for (const f of ouvintes) f(); }
      aplicarNivel();
      try { localStorage.setItem("metaverso.volume", String(volume)); } catch (e) {}
    },
  };

  // Qualquer toque libera o som (e o retoma se o iPhone o interrompeu, por ligação ou tela bloqueada).
  const gesto = () => { window.__metaversoSom.destravar(); };
  for (const ev of ["touchend", "pointerdown", "pointerup", "click", "keydown"]) addEventListener(ev, gesto, { capture: true, passive: true });
  // aba escondida ou tela bloqueada: pausa o som; ao voltar, retoma (ou espera o próximo toque)
  document.addEventListener("visibilitychange", () => {
    if (!unico) return;
    if (document.hidden) unico.suspend().catch(() => {});
    else if (liberado) unico.resume().catch(() => {});
  });
})();
