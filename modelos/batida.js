// Batida de coração feita em código (Web Audio), sem arquivo de som.
// Cada batida é um "tum-tá": duas pancadas graves com um toque mais agudo por cima, para soar também na caixinha do celular.
// O ritmo anda devagar (como um coração de verdade) e cada pancada muda um pouco de força, altura e duração.
// Há dois timbres: "coracao" (o natural) e "petg" (experimental: as mesmas batidas como pancadas na casca de plástico,
// com parciais fora da série harmônica, como uma peça oca, e um eco curto de dentro da bacia).
// Custo: um timer a cada 200 ms e meia dúzia de nós de áudio por pancada, que o navegador recolhe sozinho.

// Gerador de números com semente, para os testes repetirem a mesma sequência.
export function sorteio(semente = (Math.random() * 2 ** 32) >>> 0) {
  let s = semente >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
  r.gauss = () => { let u = 0; for (let i = 0; i < 4; i++) u += r(); return (u - 2) * 1.73 };   // aproximação leve de uma normal
  return r;
}

// Plano das batidas: devolve { proxima() } que dá a próxima batida com seus dois sons.
// A batida do coração é o "tum" (fechamento das válvulas grandes) e, logo depois, o "tá" (válvulas da saída), mais curto e agudo.
export function ritmo(o = {}, r = sorteio(o.semente)) {
  const base = o.bpm ?? 66, min = o.min ?? 56, max = o.max ?? 82;
  let bpm = base, alvo = base, t = 0;
  return {
    proxima() {
      if (r() < .06) alvo = base + r.gauss() * 6;               // de vez em quando o ritmo de fundo muda um pouco
      bpm += (alvo - bpm) * .12 + r.gauss() * .9;             // e anda até lá sem saltos
      bpm = Math.min(max, Math.max(min, bpm));
      const ciclo = 60 / bpm * (1 + r.gauss() * .018);        // variação de batida para batida
      const forte = r() < .07 ? 1.18 : 1;                     // uma batida mais cheia de vez em quando
      const lub = { t, f: 58 * (1 + r.gauss() * .05), g: .95 * forte * (1 + r.gauss() * .08), d: .17 * (1 + r.gauss() * .07), clique: 1 };
      const dt = .29 * Math.sqrt(ciclo) * (1 + r.gauss() * .04); // o intervalo tum-tá encurta pouco quando o ritmo acelera
      const dub = { t: t + dt, f: 74 * (1 + r.gauss() * .05), g: .62 * forte * (1 + r.gauss() * .1), d: .12 * (1 + r.gauss() * .07), clique: 1.35 };
      const b = { t, bpm, ciclo, sons: [lub, dub] };
      t += ciclo;
      return b;
    }
  };
}

// Toca o plano num AudioContext que já foi criado num toque do usuário (regra de autoplay dos navegadores).
export function batida(ctx, o = {}) {
  const saida = ctx.createGain(); saida.gain.value = o.volume ?? .45;
  const filtro = ctx.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = o.abafado ?? 1400; filtro.Q.value = .5;
  filtro.connect(saida).connect(ctx.destination);
  // ruído curto, gerado uma vez só, para o "corpo" da pancada
  const ruido = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .25), ctx.sampleRate);
  { const d = ruido.getChannelData(0), r = sorteio(7); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1 }

  // eco curto, só usado no timbre "petg": atraso com realimentação abafada, como o oco do coração
  const eco = ctx.createDelay(.5), ecoFb = ctx.createGain(), ecoF = ctx.createBiquadFilter(), ecoMix = ctx.createGain();
  eco.delayTime.value = .19; ecoFb.gain.value = .34; ecoF.type = "lowpass"; ecoF.frequency.value = 1800; ecoMix.gain.value = .42;
  eco.connect(ecoF).connect(ecoFb).connect(eco); ecoF.connect(ecoMix).connect(filtro);
  // parciais de uma casca fina (razões de uma placa/sino), cada uma some num tempo diferente
  const PARC = [[1, 1, 1], [2.32, .55, .62], [4.25, .32, .4], [6.63, .2, .27], [9.38, .11, .18]];
  function pancadaPetg(s, t0) {
    const base = s.f * 3.9, g = s.g * .8, fim = t0 + s.d * 5;
    for (const [k, a, dec] of PARC) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.frequency.setValueAtTime(base * k * (1 + (Math.random() - .5) * .012), t0);
      og.gain.setValueAtTime(0, t0); og.gain.linearRampToValueAtTime(g * a / (1 + k * .15), t0 + .003);
      og.gain.exponentialRampToValueAtTime(.0004, t0 + s.d * 4.4 * dec);
      o.connect(og); og.connect(filtro); og.connect(eco);
      o.start(t0); o.stop(fim);
    }
    // estalo do toque: ruído curto num filtro de banda
    const nz = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    nz.buffer = ruido; nf.type = "bandpass"; nf.frequency.value = 1900 * s.clique; nf.Q.value = 1.4;
    ng.gain.setValueAtTime(g * .5, t0); ng.gain.exponentialRampToValueAtTime(.0005, t0 + .025);
    nz.connect(nf).connect(ng); ng.connect(filtro); ng.connect(eco);
    nz.start(t0, Math.random() * .1); nz.stop(t0 + .04);
  }
  let tipo = o.tipo || "coracao";
  function pancadaCoracao(s, t0) {
    const fim = t0 + s.d * 2.2, g = s.g;
    // grave: seno que cai de altura, como uma membrana que relaxa
    const os = ctx.createOscillator(), og = ctx.createGain();
    os.frequency.setValueAtTime(s.f * 1.6, t0); os.frequency.exponentialRampToValueAtTime(s.f, t0 + s.d * .45);
    og.gain.setValueAtTime(0, t0); og.gain.linearRampToValueAtTime(g, t0 + .012); og.gain.exponentialRampToValueAtTime(.0008, fim);
    os.connect(og).connect(filtro);
    // médio: o mesmo movimento duas vezes mais agudo, é ele que se ouve no alto-falante do celular
    const om = ctx.createOscillator(), mg = ctx.createGain(); om.type = "triangle";
    om.frequency.setValueAtTime(s.f * 4.2, t0); om.frequency.exponentialRampToValueAtTime(s.f * 2.6, t0 + s.d * .4);
    mg.gain.setValueAtTime(0, t0); mg.gain.linearRampToValueAtTime(g * .6, t0 + .008); mg.gain.exponentialRampToValueAtTime(.0006, t0 + s.d * 1.3);
    om.connect(mg).connect(filtro);
    // corpo: ruído abafado, curto, que dá a textura de pancada surda
    const nz = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    nz.buffer = ruido; nf.type = "lowpass"; nf.frequency.value = 420 * s.clique; nf.Q.value = .9;
    ng.gain.setValueAtTime(0, t0); ng.gain.linearRampToValueAtTime(g * .45, t0 + .004); ng.gain.exponentialRampToValueAtTime(.0006, t0 + s.d * .9);
    nz.connect(nf).connect(ng).connect(filtro);
    os.start(t0); om.start(t0); nz.start(t0, Math.random() * .1);
    os.stop(fim); om.stop(fim); nz.stop(fim);
  }

  let plano = null, inicio = 0, prox = null, timer = 0, tocando = false;
  function agenda() {
    const ate = ctx.currentTime + .6;
    while (prox && inicio + prox.t < ate) {
      for (const s of prox.sons) { const t0 = inicio + s.t; if (t0 >= ctx.currentTime) (tipo === "petg" ? pancadaPetg : pancadaCoracao)(s, t0) }
      prox = plano.proxima();
    }
  }
  function liga() {
    if (tocando) return;
    tocando = true; if (ctx.state !== "running") ctx.resume();
    plano = ritmo(o); prox = plano.proxima(); inicio = ctx.currentTime + .15;
    saida.gain.cancelScheduledValues(ctx.currentTime); saida.gain.setValueAtTime(o.volume ?? .45, ctx.currentTime);
    agenda(); timer = setInterval(agenda, 200);
  }
  function desliga() {
    if (!tocando) return;
    tocando = false; clearInterval(timer); timer = 0;
    const t = ctx.currentTime; saida.gain.cancelScheduledValues(t); saida.gain.setValueAtTime(saida.gain.value, t); saida.gain.linearRampToValueAtTime(0, t + .08);
  }
  // aba escondida: para o timer e o som; ao voltar, recomeça do zero (sem despejar as batidas atrasadas)
  const vis = () => { if (!tocando) return; if (document.hidden) { clearInterval(timer); timer = 0; ctx.suspend() } else { ctx.resume(); prox = plano.proxima(); inicio = ctx.currentTime + .15 - prox.t; if (!timer) timer = setInterval(agenda, 200) } };
  document.addEventListener("visibilitychange", vis);
  return {
    liga, desliga,
    get tocando() { return tocando },
    get tipo() { return tipo },
    set tipo(v) { tipo = v },
    dispose() { desliga(); document.removeEventListener("visibilitychange", vis); setTimeout(() => { filtro.disconnect(); saida.disconnect(); eco.disconnect(); ecoF.disconnect() }, 200) }
  };
}
