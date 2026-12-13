// Efeitos do Lich no visualizador da loja: LEDs verdes nas órbitas, mandíbula que fala (animação ou microfone)
// e raio-X que mostra a topologia interna (o crânio fica transparente e a mandíbula, presa ao queixo, aparece inteira).
// Uso: const fx = (await import("modelos/lich-efeitos.js")).default({THREE, scene, root, camera, renderer, key, leve, imersivo});
//      a cada quadro fx.tick(dt, t); ao trocar de modelo fx.dispose().
// As medidas estão em metros, no espaço do GLB (Y para cima, frente para +Z), tiradas dos STL originais.

export const P = {
  // furos dos LEDs no fundo das órbitas (o LED fica ali dentro e acende a órbita pintada de preto)
  leds: [[-0.0263, 0.1610, 0.0405], [0.0383, 0.1648, 0.0415]],
  cor: 0x3dff6a,
  luz: { forca: 0.0007, alcance: 0.1, frente: 0.022 },   // luz verde que sai de cada órbita e pinta maçãs do rosto e nariz
  // a mandíbula gira em torno da linha entre os dois côndilos (quase paralela a X)
  dobradica: { ponto: [0.0075, 0.1417, -0.02655], eixo: [196.2, 1.2, 0.9] },   // medida pelo contato: os dois côndilos encostam no crânio em x = -90,6 e 105,6 mm
  abre: 0.25,          // abertura máxima da fala, em radianos (~14°): o quanto o queixo de quem veste move a peça
  ciclo: { max: 0.314, periodo: 2.6 },   // "Abrir e fechar": desce até 18° e sobe, sem parar (fecha em 0°; até 28° não toca o crânio)
  // no raio-X estas peças ficam transparentes; a mandíbula continua sólida
  fantasma: ["cranio", "aderecos"],
};

const VS_FANT = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
const FS_FANT = /* glsl */ `
uniform vec3 cor; uniform float forca; varying vec3 vN; varying vec3 vV;
void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); f = pow(f, 2.2);
  gl_FragColor = vec4(cor * (0.05 + f * forca), 0.04 + f * 0.55); }`;

export default function criar({ THREE, scene, root, camera, renderer, key, leve, imersivo }) {
  const cran = root.getObjectByName("cranio"), mand = root.getObjectByName("mandibula");
  const grupo = new THREE.Group(); grupo.name = "lich-efeitos";
  // o grupo fica no nó do crânio (sem transformação própria: o espaço é o do GLB), então acompanha a montagem
  (cran || root).add(grupo);
  root.updateMatrixWorld(true);
  const ws = new THREE.Vector3(); root.getWorldScale(ws); const k = ws.x || 1;   // unidades do mundo por metro do GLB

  // ---------- LEDs ----------
  const cor = new THREE.Color(P.cor);
  const halo = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.12, "rgba(170,255,190,.85)"); r.addColorStop(.35, "rgba(60,255,110,.28)"); r.addColorStop(1, "rgba(0,255,80,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const geoNucleo = new THREE.SphereGeometry(0.0034, 16, 12);
  const leds = P.leds.map(([x, y, z]) => {
    const matNuc = new THREE.MeshBasicMaterial({ color: cor.clone().multiplyScalar(6), toneMapped: false });
    const nuc = new THREE.Mesh(geoNucleo, matNuc);
    nuc.position.set(x, y, z); nuc.userData.decal = true;   // o visualizador pula estas malhas (contagem, normais, montagem)
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: cor, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
    spr.position.set(x, y, z + 0.004); spr.scale.setScalar(0.03);
    const luz = new THREE.PointLight(cor, P.luz.forca * k * k, P.luz.alcance * k, 2);
    luz.position.set(x, y, z + P.luz.frente);
    grupo.add(nuc, spr, luz);
    return { nuc, matNuc, spr, luz };
  });

  // ---------- mandíbula ----------
  const piv = new THREE.Vector3(...P.dobradica.ponto), eixo = new THREE.Vector3(...P.dobradica.eixo).normalize();
  const p0 = mand ? mand.position.clone() : null, q0 = mand ? mand.quaternion.clone() : null;
  const qR = new THREE.Quaternion(), vT = new THREE.Vector3();
  let ang = 0, alvo = 0, ultP = null, ultQ = null;
  function poseMand(a) {
    if (!mand) return;
    qR.setFromAxisAngle(eixo, a);
    vT.copy(p0).sub(piv).applyQuaternion(qR).add(piv);
    mand.position.copy(vT); mand.quaternion.copy(qR).multiply(q0);
    ultP = mand.position.clone(); ultQ = mand.quaternion.clone();
  }

  // fala por animação: sílabas de duração e abertura variadas, agrupadas em palavras com pausas
  let abrindo = false, tAbre = 0;
  let falando = false, tFala = 0, sil = 0, silDur = 0.2, silAbre = 0, palavra = 0, pausa = 0;
  function proximaSilaba() {
    if (palavra <= 0) { palavra = 2 + Math.floor(Math.random() * 4); pausa = Math.random() < .35 ? .25 + Math.random() * .45 : .08; }
    palavra--; silDur = .11 + Math.random() * .17; silAbre = .35 + Math.random() * .65; sil = 0;
  }
  function falaTick(dt) {
    if (pausa > 0) { pausa -= dt; return 0; }
    sil += dt; if (sil >= silDur) proximaSilaba();
    const x = sil / silDur; return silAbre * Math.sin(Math.PI * Math.min(1, x)) ** .7;
  }

  // fala pelo microfone: o volume da voz abre a boca, como o queixo de quem veste a máscara
  let mic = null;
  async function micLiga() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("sem microfone");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const ctx = new AC(); const src = ctx.createMediaStreamSource(stream); const an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
    mic = { stream, ctx, an, buf: new Float32Array(an.fftSize), piso: .01, pico: .08 };
  }
  function micDesliga() {
    if (!mic) return; mic.stream.getTracks().forEach(t => t.stop()); try { mic.ctx.close(); } catch (e) { } mic = null;
  }
  function micNivel() {
    mic.an.getFloatTimeDomainData(mic.buf); let s = 0; for (let i = 0; i < mic.buf.length; i++) s += mic.buf[i] * mic.buf[i];
    const rms = Math.sqrt(s / mic.buf.length);
    mic.piso = Math.min(rms, mic.piso * 1.002 + 1e-5);   // ruído de fundo: desce rápido, sobe devagar
    mic.pico = Math.max(mic.piso * 4 + .02, rms, mic.pico * .997);
    return Math.max(0, Math.min(1, (rms - mic.piso * 1.6) / (mic.pico - mic.piso * 1.6)));
  }

  // ---------- raio-X ----------
  let raiox = false; const guardados = new Map();
  const matFant = new THREE.ShaderMaterial({ vertexShader: VS_FANT, fragmentShader: FS_FANT, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { cor: { value: new THREE.Color(0x9fd8ff) }, forca: { value: 1.6 } } });
  function raioxAplica(on) {
    raiox = on;
    for (const n of P.fantasma) {
      const o = root.getObjectByName(n); if (!o) continue;
      o.traverse(m => {
        if (!m.isMesh || m.parent === grupo || m === grupo) return;
        // com "Ver normais" ligado o material da tela é a cópia de normais e o original fica em userData.matOrig: troca lá
        const u = m.userData, temN = !!u.matOrig;
        if (on) { if (!guardados.has(m)) guardados.set(m, temN ? u.matOrig : m.material); if (temN) u.matOrig = matFant; else m.material = matFant; m.castShadow = false; }
        else if (guardados.has(m)) { if (temN) u.matOrig = guardados.get(m); else m.material = guardados.get(m); m.castShadow = true; guardados.delete(m); }
      });
    }
  }

  // ---------- botões (só no visualizador; no imersivo ele fala sozinho de vez em quando) ----------
  const botoes = [];
  const barra = !imersivo && document.querySelector("#viewer .vtools"), antesDe = barra && barra.querySelector("#vreset");
  function botao(texto, fn) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = texto; b.setAttribute("aria-pressed", "false"); b.dataset.lich = "1";
    b.addEventListener("click", fn); if (barra) barra.insertBefore(b, antesDe || null); botoes.push(b); return b;
  }
  let bAbre = null, bFala = null, bMic = null, bRx = null;
  const falaUI = () => { if (bAbre) bAbre.setAttribute("aria-pressed", String(abrindo)); if (bFala) bFala.setAttribute("aria-pressed", String(falando)); if (bMic) { bMic.setAttribute("aria-pressed", String(!!mic)); } };
  if (barra) {
    bAbre = botao("Abrir e fechar", () => { if (mic) { micDesliga(); bMic.textContent = "Falar no microfone"; } abrindo = !abrindo; tAbre = 0; if (abrindo) falando = false; falaUI(); });
    bFala = botao("Falar", () => { if (mic) { micDesliga(); bMic.textContent = "Falar no microfone"; } falando = !falando; tFala = 0; palavra = 0; if (falando) abrindo = false; falaUI(); });
    bMic = botao("Falar no microfone", async () => {
      if (mic) { micDesliga(); bMic.textContent = "Falar no microfone"; falaUI(); return; }
      falando = false; abrindo = false; bMic.disabled = true; bMic.textContent = "Pedindo o microfone…";
      try { await micLiga(); bMic.textContent = "Desligar microfone"; }
      catch (e) { console.warn("microfone:", e); bMic.textContent = "Microfone indisponível"; setTimeout(() => { if (!mic && bMic) bMic.textContent = "Falar no microfone"; }, 3500); }
      bMic.disabled = false; falaUI();
    });
    bRx = botao("Raio-X", () => { raioxAplica(!raiox); bRx.setAttribute("aria-pressed", String(raiox)); });
  }
  // montar e ver peças assumem as peças: a fala para e a mandíbula volta ao lugar
  const pararTudo = () => { falando = false; abrindo = false; if (mic) { micDesliga(); if (bMic) bMic.textContent = "Falar no microfone"; } ang = alvo = 0; if (mand && ultP) { mand.position.copy(p0); mand.quaternion.copy(q0); } ultP = ultQ = null; falaUI(); };
  const outros = ["#vmontar", "#vpecas"].map(s => document.querySelector(s)).filter(Boolean);
  outros.forEach(b => b.addEventListener("click", pararTudo));

  let tAuto = 3;   // imersivo: fala sozinho por alguns segundos, de tempos em tempos
  function tick(dt, t) {
    // a mandíbula foi movida por outro (montagem, ver peças): para a fala e não mexe mais nela
    if (mand && ultP && (!mand.position.equals(ultP) || !mand.quaternion.equals(ultQ))) { falando = false; abrindo = false; if (mic) micDesliga(); ultP = ultQ = null; ang = alvo = 0; falaUI(); if (bMic) bMic.textContent = "Falar no microfone"; }
    if (imersivo) { tAuto -= dt; if (tAuto <= 0) { falando = !falando; tAuto = falando ? 2.2 + Math.random() * 1.6 : 6 + Math.random() * 6; palavra = 0; } }
    const antes = ang;
    if (abrindo && !mic) { tAbre += dt; ang = P.ciclo.max * .5 * (1 - Math.cos(2 * Math.PI * tAbre / P.ciclo.periodo)); }   // desce e sobe, suave
    else {
      alvo = mic ? micNivel() : falando ? falaTick(dt) : 0;
      ang += (alvo * P.abre - ang) * Math.min(1, dt * (alvo * P.abre > ang ? 22 : 12));
      if (Math.abs(ang) < 1e-4 && !falando && !mic) ang = 0;
    }
    if (mand && (ang !== antes || ultP)) poseMand(ang);
    if (ang === 0 && ultP && !falando && !abrindo && !mic) ultP = ultQ = null;   // de volta ao lugar: solta a peça
    // LEDs: tremulam de leve e acendem mais com a voz
    const voz = Math.min(1, ang / P.abre);
    const fl = .92 + .05 * Math.sin(t * 13.1) + .03 * Math.sin(t * 31.7 + 1.3);
    for (const l of leds) {
      const f = fl * (1 + .9 * voz);
      l.luz.intensity = P.luz.forca * k * k * f;
      l.matNuc.color.copy(cor).multiplyScalar(6 * f);
      l.spr.scale.setScalar(0.03 * (.9 + .35 * voz));
    }
  }

  function dispose() {
    pararTudo(); micDesliga(); raioxAplica(false);
    outros.forEach(b => b.removeEventListener("click", pararTudo));
    botoes.forEach(b => b.remove());
    if (grupo.parent) grupo.parent.remove(grupo);
    geoNucleo.dispose(); halo.dispose(); matFant.dispose();
    leds.forEach(l => { l.matNuc.dispose(); l.spr.material.dispose(); });
  }

  return { grupo, tick, dispose, ocultar(on) { grupo.visible = !on; } };
}
