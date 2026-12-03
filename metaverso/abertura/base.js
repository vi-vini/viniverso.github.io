// Roda antes do Unity. Três coisas:
// 1. Junta as 8 partes dos dados do mundo num só fluxo, sem guardar cópias na memória
//    (no iPhone, cada cópia de 183 MB conta para o limite que fecha a aba).
// 2. Um único contexto de áudio para a página: a abertura o destrava no primeiro toque e o Unity
//    o reaproveita, então o som do jogo já entra liberado (o iPhone só libera áudio dentro de um toque).
// 3. Volume geral e mudo, controlados pela abertura e guardados no aparelho.
(function () {
  // ---------- dados do mundo ----------
  const original = window.fetch.bind(window);
  const PARTES = 8, TOTAL = 183098530;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  window.__mundoBaixado = 0;

  window.fetch = function (url, opcoes) {
    const endereco = typeof url === "string" ? url : url.url;
    if (!/BuildGORN\.data(\?|$)/.test(endereco)) return original(url, opcoes);

    let parte = 0, leitor = null, lidosDaParte = 0, pular = 0;
    // abre a parte atual; se a rede cair no meio, retoma do byte em que parou
    async function abrir(tentativa) {
      tentativa = tentativa || 0;
      try {
        const cabecalhos = lidosDaParte ? { Range: "bytes=" + lidosDaParte + "-" } : undefined;
        const r = await original(endereco.replace(/BuildGORN\.data/, "BuildGORN.data.part" + parte), { headers: cabecalhos, cache: "default" });
        if (!r.ok) throw new Error("parte " + parte + ": HTTP " + r.status);
        pular = lidosDaParte && r.status === 200 ? lidosDaParte : 0; // servidor ignorou o Range
        leitor = r.body.getReader();
      } catch (erro) {
        if (tentativa >= 5) throw erro;
        await espera(1200 * (tentativa + 1));
        return abrir(tentativa + 1);
      }
    }
    const corpo = new ReadableStream({
      async pull(controle) {
        for (;;) {
          if (!leitor) {
            if (parte >= PARTES) { controle.close(); return; }
            parte++; lidosDaParte = 0;
            await abrir();
          }
          let lido;
          try { lido = await leitor.read(); }
          catch (erro) { leitor = null; await abrir(); continue; } // mesma parte, a partir de lidosDaParte
          if (lido.done) { leitor = null; continue; }
          let bloco = lido.value;
          if (pular) { const k = Math.min(pular, bloco.length); pular -= k; bloco = bloco.subarray(k); if (!bloco.length) continue; }
          lidosDaParte += bloco.length;
          window.__mundoBaixado = Math.min(1, window.__mundoBaixado + bloco.length / TOTAL);
          controle.enqueue(bloco);
          return;
        }
      },
      cancel() { if (leitor) leitor.cancel(); },
    });
    return Promise.resolve(new Response(corpo, { status: 200, headers: { "Content-Type": "application/octet-stream", "Content-Length": String(TOTAL) } }));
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
  // No celular cada som é decodificado em 32 kHz e misturado para mono (~120 MB), um de cada vez
  // para não juntar vários na memória ao mesmo tempo. No computador nada muda.
  const celular = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const TAXA_CELULAR = 32000;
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
