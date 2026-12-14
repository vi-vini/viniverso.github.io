// Efeitos do Lich no visualizador da loja: LEDs verdes nas órbitas, mandíbula que fala (animação ou microfone),
// raio-X que mostra a topologia interna (crânio, adereços e roupa ficam transparentes: aparece a cabeça de quem veste,
// com a mandíbula presa ao queixo), mãos de esqueleto que abrem e fecham (cada falange gira na sua junta) e a
// montagem em cena: cada encaixe num plano detalhe (cabeça e corpo, crânio, um chifre, o outro, mandíbula, LEDs ligam).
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
  fantasma: ["cranio", "aderecos", "roupa"],   // roupa: quando voltar a existir no GLB
  maos: { periodo: 2.8, atraso: 0.32 },   // abrir e fechar: ciclo e atraso de um dedo para o outro (rad de fase)
};

// ---------- montagem em cena ----------
// Cada encaixe anda em linha reta pela direção de encaixe medida nas malhas e para exatamente no lugar (sem quique).
// Direções (metros do GLB): chifre = normal do apoio no crânio; coroa desce; prendedor entra pelo eixo do pino, por trás;
// crânio vem de frente até o rosto do scan; mandíbula sobe aberta até os côndilos e fecha girando na dobradiça.
const DIR = {
  cranio: [0, 0, 0.30], chifre: [0.93 * .2, -0.044 * .2, 0.364 * .2], "chifre-quebrado": [-0.92 * .2, -0.055 * .2, 0.389 * .2],
  coroa: [0, 0.17, 0], prendedor: [0.042 * .06, 0.139 * .06, -0.989 * .06],
};
const QUEIXO = [0.0133, 0.0877, 0.0146];   // onde o queixo do scan encosta na mandíbula
// e: [peça, início no plano (s), duração (s), tipo]  tipos: "reto" (desliza pela DIR), "dobradica", "maos"
// fx: efeitos do plano: scan (o scan surge), pint (pintura aparece), pele (cards crescem), eixo (eixo da dobradiça),
//     fantasma (mandíbula transparente), leds (acendem), maos (abrem e fecham)
const PASSO = [
  { d: 4.6, leg: "Scan 3D do rosto do cliente", cam: [[0.46, 0.26, 0.56], [0.10, 0.21, 0.70]], alvo: [[0, 0.15, -0.04], [0, 0.15, -0.04]], fx: { scan: [0.2, 1.4] } },
  { d: 3.6, leg: "Crânio impresso, sem pintura, encaixando no rosto", cam: [[0.44, 0.22, 0.48], [0.36, 0.21, 0.55]], alvo: [[0.01, 0.17, 0.0], [0.01, 0.17, 0.01]], e: [["cranio", 0.3, 2.6, "reto"]] },
  { d: 4.8, leg: "Mandíbula: o eixo de rotação passa pelos dois côndilos", cam: [[0.34, 0.17, 0.12], [0.29, 0.16, 0.17]], alvo: [[0.06, 0.13, -0.02], [0.05, 0.13, -0.02]], e: [["mandibula", 0.6, 3.6, "dobradica"]], fx: { eixo: [0.1, 99] } },
  { d: 3.6, leg: "O queixo do scan apoia na mandíbula", cam: [[-0.26, 0.03, 0.30], [-0.21, 0.04, 0.33]], alvo: [QUEIXO, QUEIXO], fx: { fantasma: [0.2, 3.2], eixo: [0, 2.8] } },
  { d: 2.8, leg: "Chifre", cam: [[0.42, 0.40, 0.42], [0.35, 0.36, 0.47]], alvo: [[0.12, 0.25, -0.03], [0.11, 0.24, -0.02]], e: [["chifre", 0.3, 2.0, "reto"]] },
  { d: 2.8, leg: "Chifre quebrado", cam: [[-0.42, 0.38, 0.42], [-0.35, 0.34, 0.47]], alvo: [[-0.10, 0.23, -0.01], [-0.10, 0.23, 0.0]], e: [["chifre-quebrado", 0.3, 2.0, "reto"]] },
  { d: 4.2, leg: "Faixa de couro: três apoios, dos lados e no topo, presos na nuca", cam: [[-0.44, 0.42, -0.50], [-0.31, 0.35, -0.57]], alvo: [[0.0, 0.19, -0.10], [0.0, 0.18, -0.11]], fx: { faixa: [0.3, 3.2] } },
  { d: 3.0, leg: "Presilha no plástico: a tira passa pela barra, volta e leva dois rebites", cam: [[0.25, 0.22, -0.02], [0.21, 0.20, 0.01]], alvo: [[0.10, 0.17, -0.045], [0.10, 0.17, -0.04]] },
  { d: 3.2, leg: "Coroa e prendedor", cam: [[0.30, 0.56, 0.50], [0.20, 0.52, 0.55]], alvo: [[0.01, 0.31, -0.02], [0.01, 0.31, -0.02]], e: [["coroa", 0.2, 1.6, "reto"], ["prendedor", 1.9, 1.1, "reto"]] },
  { d: 4.2, leg: "Pintura", cam: [[0.0, 0.21, 0.66], [0.07, 0.19, 0.56]], alvo: [[0.008, 0.18, 0.0], [0.008, 0.18, 0.0]], fx: { pint: [0.3, 3.4] } },
  { d: 2.8, leg: "Pele solta (cards)", cam: [[0.19, 0.11, 0.34], [0.15, 0.10, 0.31]], alvo: [[0.01, 0.09, 0.05], [0.01, 0.09, 0.05]], fx: { pele: [0.2, 2.0] } },
  { d: 2.6, leg: "LEDs", cam: [[0.0, 0.175, 0.36], [0.0, 0.17, 0.26]], alvo: [[0.006, 0.163, 0.04], [0.006, 0.163, 0.04]], fx: { leds: 0.4 } },
  { d: 4.4, leg: "Mãos impressas, presas à luva", cam: [[0.0, 0.12, 1.45], null], alvo: [[0.0, 0.10, 0.0], null], e: [["maos", 0.1, 2.0, "maos"]], fx: { maos: [1.4, 99] } },
];
const RAPIDA = [
  { d: 2.0, leg: "Scan do rosto", cam: [[0.40, 0.24, 0.55], [0.22, 0.21, 0.64]], alvo: [[0, 0.15, -0.04], [0, 0.15, -0.04]], fx: { scan: [0.1, 1.2] } },
  { d: 2.4, leg: "Crânio", cam: [[0.40, 0.22, 0.50], [0.34, 0.21, 0.55]], alvo: [[0.01, 0.17, 0.01], [0.01, 0.17, 0.01]], e: [["cranio", 0.1, 1.8, "reto"]] },
  { d: 2.2, leg: "Chifre", cam: [[0.42, 0.40, 0.42], [0.36, 0.37, 0.46]], alvo: [[0.12, 0.25, -0.03], [0.11, 0.24, -0.02]], e: [["chifre", 0.1, 1.6, "reto"]] },
  { d: 2.2, leg: "Chifre quebrado", cam: [[-0.42, 0.38, 0.42], [-0.36, 0.35, 0.46]], alvo: [[-0.10, 0.23, -0.01], [-0.10, 0.23, 0.0]], e: [["chifre-quebrado", 0.1, 1.6, "reto"]] },
  { d: 2.6, leg: "Faixa de couro", cam: [[-0.42, 0.40, -0.50], [-0.32, 0.35, -0.56]], alvo: [[0.0, 0.19, -0.10], [0.0, 0.18, -0.11]], fx: { faixa: [0.1, 2.0] } },
  { d: 2.6, leg: "Mandíbula na dobradiça", cam: [[0.40, 0.08, 0.36], [0.34, 0.09, 0.40]], alvo: [[0.03, 0.10, 0.01], [0.02, 0.11, 0.02]], e: [["mandibula", 0.1, 2.2, "dobradica"]] },
  { d: 2.2, leg: "LEDs ligam", cam: [[0.0, 0.175, 0.36], [0.0, 0.17, 0.27]], alvo: [[0.006, 0.163, 0.04], [0.006, 0.163, 0.04]], fx: { leds: 0.3 } },
  { d: 2.4, leg: "Coroa e prendedor", cam: [[0.30, 0.56, 0.50], [0.22, 0.52, 0.54]], alvo: [[0.01, 0.31, -0.02], [0.01, 0.31, -0.02]], e: [["coroa", 0.1, 1.2, "reto"], ["prendedor", 1.3, 0.9, "reto"]] },
  { d: 3.4, leg: "Lich", cam: [[0.0, 0.12, 1.45], null], alvo: [[0.0, 0.10, 0.0], null], e: [["maos", 0.1, 1.6, "maos"]], fx: { maos: [1.2, 99] } },
];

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

  // ---------- mãos: as juntas vêm do GLB (extras.junta: base, abertura e flexão aberta/fechada, ordem do dedo) ----------
  const juntas = []; root.traverse(o => { const j = o.userData && o.userData.junta; if (j) juntas.push({ o, j, q0: o.quaternion.clone() }); });
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), EZ = new THREE.Vector3(0, 0, 1), EX = new THREE.Vector3(1, 0, 0), D2R = Math.PI / 180;
  let maosOn = juntas.length > 0, tMaos = 0, fechaMaos = 0;
  function poseMaos(c) {   // c: 0 aberta .. 1 fechada (número ou função do dedo)
    for (const { o, j } of juntas) {
      const x = typeof c === "function" ? c(j.ordem) : c;
      o.quaternion.fromArray(j.base).multiply(qa.setFromAxisAngle(EZ, (j.abd[0] + (j.abd[1] - j.abd[0]) * x) * D2R))
        .multiply(qb.setFromAxisAngle(EX, (j.flex[0] + (j.flex[1] - j.flex[0]) * x) * D2R));
    }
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
        if (m.material && m.material.alphaTest > 0) { m.visible = !on; return; }   // pele solta (cards com alfa): some no raio-X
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
  let bAbre = null, bFala = null, bMic = null, bRx = null, bMaos = null;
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
    if (juntas.length) { bMaos = botao("Abrir e fechar as mãos", () => { maosOn = !maosOn; bMaos.setAttribute("aria-pressed", String(maosOn)); }); bMaos.setAttribute("aria-pressed", String(maosOn)); }
  }
  // montar e ver peças assumem as peças: a fala para e a mandíbula volta ao lugar
  const pararTudo = () => { falando = false; abrindo = false; if (mic) { micDesliga(); if (bMic) bMic.textContent = "Falar no microfone"; } ang = alvo = 0; if (mand && ultP) { mand.position.copy(p0); mand.quaternion.copy(q0); } ultP = ultQ = null; falaUI(); };
  const outros = ["#vpecas"].map(s => document.querySelector(s)).filter(Boolean);
  outros.forEach(b => b.addEventListener("click", pararTudo));

  // ---------- montagem em cena ----------
  const holderEl = renderer.domElement.parentElement;
  let cine = null;
  const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q1 = new THREE.Quaternion();
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;    // entra e sai suave, sem passar do ponto
  const cl01 = x => Math.min(1, Math.max(0, x));
  function camW(a, out) { return root.localToWorld(out.set(a[0], a[1], a[2])); }

  // shaders extras: o scan surge por uma linha de varredura, a pintura cobre o branco da impressão, a pele cresce da raiz
  const U = { scan: { value: 1 }, pint: { value: 1 }, pele: { value: 1 }, faixa: { value: 1 }, inv: { value: new THREE.Matrix4() } };   // inv: mundo -> espaço do GLB (o gltfpack quantiza as posições)
  const SCAN_Y = [-0.01, 0.30];
  function remenda(m, chave, vs, fs) {
    if (!m || m.userData.lichFx) return; m.userData.lichFx = 1;
    const antes = m.onBeforeCompile, ck = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (sh, r) => {
      if (antes) antes.call(m, sh, r);
      Object.assign(sh.uniforms, { uLScan: U.scan, uLPint: U.pint, uLPele: U.pele, uLFaixa: U.faixa, uLInv: U.inv });
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLPos;\nuniform mat4 uLInv;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLPos = (uLInv * modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLPos;\nuniform float uLScan,uLPint,uLPele,uLFaixa;\nfloat lHash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat lRuido(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(lHash(i),lHash(i+vec3(1,0,0)),f.x),mix(lHash(i+vec3(0,1,0)),lHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(lHash(i+vec3(0,0,1)),lHash(i+vec3(1,0,1)),f.x),mix(lHash(i+vec3(0,1,1)),lHash(i+vec3(1,1,1)),f.x),f.y),f.z);}");
      if (vs) sh.vertexShader = vs(sh.vertexShader);
      sh.fragmentShader = fs(sh.fragmentShader);
    };
    m.customProgramCacheKey = () => ck() + "|lich-" + chave; m.needsUpdate = true;
  }
  const mats = { scan: null, lich: null, pele: null, couro: null, metal: null };
  root.traverse(o => { if (!o.isMesh || !o.material) return; const n = o.material.name; if (n === "scan") mats.scan = o.material; if (n === "lich") mats.lich = o.material; if (n === "pele-solta") mats.pele = o.material; if (n === "couro") mats.couro = o.material; if (n === "metal") mats.metal = o.material; });
  remenda(mats.scan, "scan", null, f => f.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n float lCorte=mix(" + SCAN_Y[1].toFixed(3) + "," + SCAN_Y[0].toFixed(3) + ",uLScan); if(uLScan<1.0&&vLPos.y<lCorte) discard;")
    .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n if(uLScan<1.0){float b=1.-smoothstep(0.,.006,vLPos.y-lCorte); totalEmissiveRadiance+=vec3(.25,1.,.6)*b*3.; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.95,.75),b*.6);}"));
  remenda(mats.lich, "pint", null, f => f.replace("#include <map_fragment>", "#include <map_fragment>\n if(uLPint<1.0){float h=1.-(vLPos.y+.06)/.48+ (lRuido(vLPos*90.)-.5)*.18 + (lRuido(vLPos*18.)-.5)*.22; float pr=smoothstep(h-.02,h+.02,uLPint*1.35-.12); diffuseColor.rgb=mix(vec3(.92,.92,.9),diffuseColor.rgb,pr);}"));
  for (const [k, m] of [["couro", mats.couro], ["metal", mats.metal]]) remenda(m, "faixa-" + k, null, f => f.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n if(uLFaixa<1.0&&vLPos.z<mix(-.015,-.235,uLFaixa)) discard;"));
  remenda(mats.pele, "pele", null, f => f.replace("#include <map_fragment>", "#include <map_fragment>\n#ifdef USE_MAP\n if(uLPele<1.0&&fract(vMapUv.y*4.)>uLPele*.985) discard;\n#endif"));

  // eixo da dobradiça: uma barra fina que passa pelos dois côndilos, com um anel em cada um
  const eixoG = new THREE.Group(); eixoG.visible = false; grupo.add(eixoG);
  const matEixo = new THREE.MeshBasicMaterial({ color: 0xffc23a, toneMapped: false, transparent: true, opacity: .95, depthTest: false });
  { const L = 0.27, g1 = new THREE.CylinderGeometry(0.0011, 0.0011, L, 10), bar = new THREE.Mesh(g1, matEixo); bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), eixo); bar.position.copy(piv); bar.renderOrder = 9; bar.userData.decal = true; eixoG.add(bar);
    for (const x of [0.1056, -0.0906]) { const g2 = new THREE.TorusGeometry(0.008, 0.0012, 8, 32), an = new THREE.Mesh(g2, matEixo); an.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), eixo); an.position.copy(piv).addScaledVector(eixo, (x - piv.x) / eixo.x); an.renderOrder = 9; an.userData.decal = true; eixoG.add(an); } }
  // mandíbula transparente para ver o queixo do scan por dentro
  let mandMat = null; const matVidro = mats.lich ? mats.lich.clone() : null;
  if (matVidro) { matVidro.map = null; matVidro.color.set(0xe9eef2); matVidro.transparent = true; matVidro.opacity = .3; matVidro.depthWrite = false; }
  function vidro(on) {
    if (!mand || !matVidro) return;
    mand.traverse(m => { if (!m.isMesh) return; if (m.material && m.material.alphaTest > 0) { m.visible = !on; return; }
      if (on) { if (!m.userData.lichMat) m.userData.lichMat = m.material; m.material = matVidro; } else if (m.userData.lichMat) { m.material = m.userData.lichMat; delete m.userData.lichMat; } });
  }
  const maosG = root.getObjectByName("maos");

  function overlay() {
    const o = document.createElement("div"); o.className = "lich-cine";
    o.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden";
    const barra1 = document.createElement("div"), barra2 = document.createElement("div"), leg = document.createElement("div");
    for (const b of [barra1, barra2]) b.style.cssText = "position:absolute;left:0;right:0;height:0;background:#000;transition:height .6s ease";
    barra1.style.top = "0"; barra2.style.bottom = "0";
    leg.style.cssText = "position:absolute;left:4%;right:4%;bottom:11%;text-align:center;color:#f2f2ea;font:600 clamp(13px,2.1vw,20px)/1.25 system-ui,sans-serif;letter-spacing:.03em;text-shadow:0 1px 6px #000;opacity:0;transition:opacity .35s";
    o.append(barra1, barra2, leg);
    if (getComputedStyle(holderEl).position === "static") holderEl.style.position = "relative";
    holderEl.appendChild(o); requestAnimationFrame(() => { barra1.style.height = barra2.style.height = "9%"; });
    return { o, barra1, barra2, leg };
  }
  function cineInicia(lista) {
    if (imersivo || !root) return;
    if (cine) cineFim(true);
    pararTudo(); if (raiox) { raioxAplica(false); if (bRx) bRx.setAttribute("aria-pressed", "false"); }
    const pecas = new Map(); let t = 0; const planos = [];
    for (const p of lista) {
      const pl = Object.assign({ t0: t, e: [], fx: {} }, p); planos.push(pl);
      for (const [nome, ini, dur, tipo] of pl.e) {
        const o = root.getObjectByName(nome); if (!o) continue;
        pecas.set(o, { o, nome, t0: t + ini, dur, tipo, p0: o.position.clone(), q0: o.quaternion.clone(), s0: o.scale.clone() });
      }
      t += p.d;
    }
    const temScan = lista.some(p => p.fx && p.fx.scan), temPint = lista.some(p => p.fx && p.fx.pint), temPele = lista.some(p => p.fx && p.fx.pele), temFaixa = lista.some(p => p.fx && p.fx.faixa);
    root.updateMatrixWorld(true); const caixa = new THREE.Box3().setFromObject(root);
    for (const pc of pecas.values()) pc.o.visible = false;
    U.scan.value = temScan ? 0 : 1; U.pint.value = temPint ? 0 : 1; U.pele.value = temPele ? 0 : 1; U.faixa.value = temFaixa ? 0 : 1;
    const ov = barra ? overlay() : null;
    let bPula = null;
    if (barra) { bPula = document.createElement("button"); bPula.type = "button"; bPula.textContent = "Pular"; bPula.dataset.lich = "1"; bPula.addEventListener("click", () => cineFim(true)); barra.insertBefore(bPula, barra.firstChild); }
    cine = { t: 0, fim: t, planos, pecas, ov, bPula, cam0: camera.position.clone(), q0: camera.quaternion.clone(), leds: 0, legAtual: null, maos: false, temScan, temPint, temPele, caixa };
    maosT = 0;
  }
  function janela(fx, T0, T) { if (!fx) return null; return cl01((T - T0 - fx[0]) / (fx[1] - fx[0] || 1e-3)); }
  function cinePose(c) {
    const T = c.t;
    for (const pc of c.pecas.values()) {
      const x = cl01((T - pc.t0) / pc.dur), e = eio(x), o = pc.o;
      o.visible = T >= pc.t0;
      if (pc.tipo === "dobradica") {   // sobe aberta até os côndilos (60% do tempo) e fecha girando no eixo (40%)
        const a1 = eio(cl01(x / .55)), a2 = eio(cl01((x - .55) / .45)), abre = 0.42 * (1 - a2);
        qR.setFromAxisAngle(eixo, abre);
        o.position.copy(pc.p0).sub(piv).applyQuaternion(qR).add(piv).add(_v1.set(0, -0.09 * (1 - a1), 0.03 * (1 - a1)));
        o.quaternion.copy(qR).multiply(pc.q0);
      } else if (pc.tipo === "maos") {   // as mãos sobem de baixo, retas, cada uma pelo seu lado
        o.position.copy(pc.p0).add(_v1.set(0, -0.32 * (1 - e), 0.05 * (1 - e)));
      } else {
        const d = DIR[pc.nome] || [0, 0, 0];
        o.position.copy(pc.p0).add(_v1.set(d[0], d[1], d[2]).multiplyScalar(1 - e)); o.quaternion.copy(pc.q0);
      }
    }
    // efeitos por plano (cada um continua no estado final depois do seu plano)
    let ledsOn = 0, eixoOn = false, vidroOn = false, maosOn2 = false;
    for (const p of c.planos) {
      if (T < p.t0) break;
      const f = p.fx;
      if (f.scan) U.scan.value = eio(janela(f.scan, p.t0, T));
      if (f.pint) U.pint.value = janela(f.pint, p.t0, T);
      if (f.pele) U.pele.value = eio(janela(f.pele, p.t0, T));
      if (f.faixa) U.faixa.value = eio(janela(f.faixa, p.t0, T));
      if (f.eixo) eixoOn = T >= p.t0 + f.eixo[0] && T < p.t0 + f.eixo[1];
      if (f.fantasma) vidroOn = T >= p.t0 + f.fantasma[0] && T < p.t0 + f.fantasma[1];
      if (f.leds != null) ledsOn = T < p.t0 + f.leds ? 0 : liga(T - p.t0 - f.leds);
      if (f.maos) maosOn2 = T >= p.t0 + f.maos[0];
    }
    const temLeds = c.planos.some(p => p.fx.leds != null);
    c.leds = temLeds ? ledsOn : 1; c.maos = maosOn2;
    eixoG.visible = eixoOn; if (vidroOn !== !!c.vidro) { vidro(vidroOn); c.vidro = vidroOn; }
    // câmera: dentro de cada plano, um movimento lento; entre planos, corte seco; o último volta para a câmera de antes
    const i = c.planos.findIndex(p => T < p.t0 + p.d); const p = c.planos[i < 0 ? c.planos.length - 1 : i];
    const u = cl01((T - p.t0) / p.d), e = eio(u);
    if (p.cam[1]) { camW(p.cam[0], _v1); camW(p.cam[1], _v2); camera.position.lerpVectors(_v1, _v2, e); camW(p.alvo[0], _v1); camW(p.alvo[1], _v2); _v1.lerp(_v2, e); camera.lookAt(_v1); }
    else {
      if (!c.fimCam) c.fimCam = enquadra();
      camW(p.cam[0], _v1); camera.position.lerpVectors(_v1, c.fimCam.p, e);
      const m = new THREE.Matrix4().lookAt(_v1, camW(p.alvo[0], _v2), camera.up); _q1.setFromRotationMatrix(m); camera.quaternion.slerpQuaternions(_q1, c.fimCam.q, e);
    }
    camera.updateMatrixWorld();
    if (c.ov && c.legAtual !== p.leg) { c.legAtual = p.leg; const L = c.ov.leg; L.style.opacity = "0"; setTimeout(() => { if (cine === c) { L.textContent = p.leg; L.style.opacity = "1"; } }, 180); }
  }
  // pose final: a do "Centralizar" do visualizador (mesmo alvo da órbita), afastada pela direção de vista até o modelo
  // inteiro caber na altura E na largura da tela (no celular em pé, as mãos também), com uma folga pequena
  function enquadra() {
    const p = camera.position.clone(), q = camera.quaternion.clone(), b = document.querySelector("#vreset");
    let r = { p: p.clone(), q: q.clone() };
    if (b) { b.click(); r = { p: camera.position.clone(), q: camera.quaternion.clone() }; camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(); }
    const cx = cine && cine.caixa; if (!cx) return r;
    const ctr = cx.getCenter(new THREE.Vector3()), sz = cx.getSize(new THREE.Vector3());
    const v = THREE.MathUtils.degToRad(camera.fov), hf = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
    const dReq = Math.max(sz.y / 2 / Math.tan(v / 2), sz.x / 2 / Math.tan(hf / 2)) * 1.06 + sz.z / 2;
    const dir = r.p.clone().sub(ctr); const d0 = dir.length();
    if (dReq > d0) r.p = ctr.clone().add(dir.multiplyScalar(dReq / d0));
    return r;
  }
  function liga(t) {   // curva de ligar: piscadas curtas e depois firme
    if (t > 1.1) return 1;
    const pisca = [[0, .05], [.12, .18], [.3, .34], [.42, .52]]; let v = 0;
    for (const [a, b] of pisca) if (t >= a && t < b) v = .85;
    return t > .55 ? Math.min(1, .3 + (t - .55) * 1.4) : v;
  }
  function cineFim(pular) {
    const c = cine; if (!c) return; cine = null;
    for (const pc of c.pecas.values()) { pc.o.visible = true; pc.o.position.copy(pc.p0); pc.o.quaternion.copy(pc.q0); pc.o.scale.copy(pc.s0); }
    U.scan.value = U.pint.value = U.pele.value = U.faixa.value = 1; eixoG.visible = false; if (c.vidro) vidro(false);
    if (pular) { const r = c.fimCam || enquadra(); camera.position.copy(r.p); camera.quaternion.copy(r.q); camera.updateMatrixWorld(); }
    if (c.ov) { c.ov.barra1.style.height = c.ov.barra2.style.height = "0"; c.ov.leg.style.opacity = "0"; setTimeout(() => c.ov.o.remove(), 700); }
    if (c.bPula) c.bPula.remove();
  }
  const bMont = document.querySelector("#vmontar");
  const montaCine = e => { e.stopImmediatePropagation(); e.preventDefault(); cineInicia(RAPIDA); };
  if (bMont && !imersivo) bMont.addEventListener("click", montaCine, true);
  let bPasso = null;
  if (barra && !imersivo) { bPasso = botao("Apresentação passo a passo", () => cineInicia(PASSO)); }
  let jaViu = false; try { jaViu = sessionStorage.getItem("lich-montagem") === "1"; sessionStorage.setItem("lich-montagem", "1"); } catch (e) { }
  if (!imersivo && barra && !jaViu && !/[?&]semmontagem/.test(location.search)) setTimeout(() => { if (!cine && root.parent) cineInicia(PASSO); }, 350);
  let maosT = 0;
  if (/[?&]teste/.test(location.search)) window.__lich = { vai(t) { if (cine) cine.t = t; }, emCena: () => !!cine, tempo: () => cine && cine.t, fim: () => cine && cine.fim, passo: () => cineInicia(PASSO), rapida: () => cineInicia(RAPIDA) };

  let tAuto = 3;   // imersivo: fala sozinho por alguns segundos, de tempos em tempos
  let ledNivel = 1, ledAntes = true, ledT = 9;
  function tick(dt, t) {
    if (cine) { U.inv.value.copy(root.matrixWorld).invert(); cine.t += dt; cinePose(cine); if (cine.t >= cine.fim) cineFim(false); }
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
    // mãos: abrem e fecham, um dedo atrás do outro
    if (juntas.length) {
      const anda = cine ? cine.maos : maosOn;
      if (anda) { maosT += dt; const w = 2 * Math.PI * maosT / P.maos.periodo; poseMaos(ord => .5 - .5 * Math.cos(w - ord * P.maos.atraso)); fechaMaos = 1; }
      else if (fechaMaos) { poseMaos(0); fechaMaos = 0; maosT = 0; }
    }
    // LEDs: só acendem com a mandíbula no lugar (montagem e "ver peças"); ao acender, piscam; tremulam e acendem mais com a voz
    let on;
    if (cine) on = cine.leds;
    else {
      const montado = !!(cran && cran.visible && mand && mand.visible && Math.abs(mand.scale.x / (mand.userData._s0 || (mand.userData._s0 = mand.scale.x)) - 1) < 1e-3);
      if (montado && !ledAntes) ledT = 0; ledAntes = montado; ledT += dt;
      on = montado ? liga(ledT) : 0;
    }
    ledNivel = on;
    const voz = Math.min(1, ang / P.abre);
    const fl = .92 + .05 * Math.sin(t * 13.1) + .03 * Math.sin(t * 31.7 + 1.3);
    for (const l of leds) {
      l.spr.visible = l.luz.visible = ledNivel > .01;
      const f = fl * (1 + .9 * voz) * ledNivel;
      l.luz.intensity = P.luz.forca * k * k * f;
      l.matNuc.color.copy(cor).multiplyScalar(Math.max(.05, 6 * f));
      l.spr.scale.setScalar(0.03 * (.9 + .35 * voz));
    }
  }

  function dispose() {
    cineFim(true); if (bMont) bMont.removeEventListener("click", montaCine, true); poseMaos(0);
    eixoG.traverse(o => { if (o.geometry) o.geometry.dispose(); }); matEixo.dispose(); if (matVidro) matVidro.dispose();
    pararTudo(); micDesliga(); raioxAplica(false);
    outros.forEach(b => b.removeEventListener("click", pararTudo));
    botoes.forEach(b => b.remove());
    if (grupo.parent) grupo.parent.remove(grupo);
    geoNucleo.dispose(); halo.dispose(); matFant.dispose();
    leds.forEach(l => { l.matNuc.dispose(); l.spr.material.dispose(); });
  }

  return { grupo, tick, dispose, ocultar(on) { grupo.visible = !on; }, montagem: cineInicia, emCena: () => !!cine };
}
