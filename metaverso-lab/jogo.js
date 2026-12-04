// Metaverso V — versão Three.js (extraída da BuildGORN da Unity)
// Fluxo: carregando → intro (câmera viaja até as letras) → TOQUE AQUI → seleção de personagem → jogo
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { computeBoundsTree, acceleratedRaycast } from "three-mesh-bvh";
import { criarEnxame } from "./fx/enxame.js";
import { criarLava } from "./fx/a1-lava.js";
import { criarPlasma } from "./fx/a2-plasma.js";
import { criarCampoDeForca } from "./fx/a3-campo.js";
import { criarAgua } from "./fx/a4-agua.js";
import { criarOndasAgua } from "./fx/ondas-agua.js";
const animados = []; // funções atualizar(t) de efeitos

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search);
for (const [chave, valor] of Object.entries({ estado: "jogo", lab: "1", painel: "1" })) {
  if (!Q.has(chave)) Q.set(chave, valor);
}
const dados = new URL("../metaverso3d/dados/", import.meta.url);
const pacoteLaboratorio = Q.get("lab") === "1";
const modoTemporarios = Q.get("temporarios");
const habilitarTemporarios = modoTemporarios !== "0";
let temporarios = null;
let acessos = null;
const modoAgua = Q.get("agua") ?? (pacoteLaboratorio ? "ondas" : "");
const ondasAgua = modoAgua === "ondas" ? criarOndasAgua() : null;
const modoCapim = Q.get("capim") ?? (pacoteLaboratorio ? "pisadas" : "");
let vegetacao;
const esculturaLaboratorio = Q.get("escultura") ?? (pacoteLaboratorio || modoTemporarios === "1" ? "completa" : null);
const modoEscultura = esculturaLaboratorio ?? (habilitarTemporarios ? "completa" : "");
let estacaoEscultura;
const laboratorio = Q.get("lab") === "base"
  || ["ondas", "base"].includes(modoAgua) || ["vento", "pisadas"].includes(modoCapim)
  || ["pecas", "pintar", "completa"].includes(esculturaLaboratorio);
const TOQUE_TELA = matchMedia("(hover: none), (pointer: coarse)").matches;

// ---------------------------------------------------------------- personagens
// Os nomes vêm dos objetos "Load Ojidu / Load Golem / Load Plume / Load Scorch" da cena Unity.
const AVATARES = [
  { nome: "Ojidu", desc: "Manto de terra e um portal no peito.", nos: ["personagem_metavers_1"] },
  { nome: "Golem", desc: "Guardião de pedra coberto de folhas.", nos: ["Folhas_high"] },
  { nome: "Plume", desc: "Plumas, galhos e um bico de pedra.", nos: ["espeto", "Cube", "Cube002", "Cube003", "Merged_c_persona", "Merged_c_persona_001"] },
  { nome: "Scorch", desc: "Feita de chama viva.", nos: ["muie_de_fogo5", "muie_de_fogo5_001", "muie_de_fogo5_002", "muie_de_fogo5_003", "muie_de_fogo5_004", "muie_de_fogo5_006", "muie_de_fogo5_007", "muie_de_fogo5_013"] },
];
const ALTURA = 1.8;
// começa diante das letras, onde a introdução termina (o PlayerSpawnPoint da Unity fica dentro da galeria: -34, 0.16, 40)
const PONTO_LABORATORIO = new THREE.Vector3(-159.5, -50, 185.5);
const SPAWN = laboratorio ? PONTO_LABORATORIO : new THREE.Vector3(-153.5, -48, 176.5);
const chave = (s) => (s || "").replace(/[^a-z0-9]/gi, "").toLowerCase();

// ---------------------------------------------------------------- renderizador
const tela = $("tela");
const r = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: "high-performance" });
r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
r.toneMapping = THREE.ACESFilmicToneMapping;
r.toneMappingExposure = 1.05;
r.outputColorSpace = THREE.SRGBColorSpace;

const cena = new THREE.Scene();
const CEU = new THREE.Color("#c4b3c2");
cena.background = CEU;
cena.fog = new THREE.Fog(CEU, 160, 1500);
cena.add(new THREE.HemisphereLight("#f4ecff", "#6b5a66", 1.5));
const sol = new THREE.DirectionalLight("#fff4d6", 2.0);
sol.position.set(-0.32, 0.77, -0.56).multiplyScalar(100);
cena.add(sol);

const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 5000);

// palco da seleção de personagem (cena separada, desenhada por cima no retângulo #palco)
const palco = new THREE.Scene();
const camPalco = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
palco.add(new THREE.HemisphereLight("#fff6ee", "#3a2a44", 1.6));
const luzChave = new THREE.DirectionalLight("#ffe7cf", 2.4); luzChave.position.set(2, 4, 5); palco.add(luzChave);
const luzRecorte = new THREE.DirectionalLight("#9fd8ff", 2.2); luzRecorte.position.set(-3, 3, -4); palco.add(luzRecorte);
palco.add(discoDeChao());
const giro = new THREE.Group(); palco.add(giro);

function discoDeChao() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, "rgba(190,160,255,.55)"); grad.addColorStop(0.55, "rgba(143,227,180,.18)"); grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.005; return m;
}

function redimensionar() {
  const w = innerWidth, h = innerHeight;
  r.setSize(w, h, false);
  cam.aspect = w / h; ajustarFov();
}
// em tela em pé, mantém a largura de visão da versão deitada (para as letras caberem)
let fovBase = 40;
function ajustarFov() {
  const ref = 16 / 9, a = cam.aspect;
  let f = fovBase;
  if (a < ref) f = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fovBase / 2)) * ref / a));
  cam.fov = Math.min(f, 100); cam.updateProjectionMatrix();
}
addEventListener("resize", redimensionar); redimensionar();

// ---------------------------------------------------------------- carregamento
const carregador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const progresso = { mundo: 0, avatares: 0 };
const mostrarProgresso = () => { $("cargaBarra").style.width = Math.round((progresso.mundo * 0.9 + progresso.avatares * 0.1) * 100) + "%"; };
const carregar = (url, k) => new Promise((ok, falha) => carregador.load(url, ok, (e) => { if (e.total) { progresso[k] = e.loaded / e.total; mostrarProgresso(); } }, falha));

const solidos = [];       // malhas usadas para chão, paredes e câmera
let alvoLetras = null;     // centro das letras METAVERSO V
let intro = null;          // amostras da câmera (intro.json)
const modelos = [];        // um Group por personagem, normalizado (pés em y=0, frente para +Z)

async function iniciar() {
  const [mundo, avs, dadosIntro] = await Promise.all([
    carregar(new URL("mundo.glb", dados).href, "mundo"),
    carregar(new URL("avatares.glb", dados).href, "avatares"),
    fetch(new URL("intro.json", dados)).then((x) => x.json()),
  ]);
  intro = dadosIntro;
  prepararMundo(mundo.scene);
  prepararAvatares(avs.scene);
  if (laboratorio || habilitarTemporarios) {
    const preparar = prepararRegiao().catch(erro => console.warn("laboratório", erro));
    if (laboratorio) await preparar;
  }
  // enxame de borboletas com VAT (OpenVAT do projeto Unity): todas numa única chamada de desenho
  criarEnxame({ pasta: new URL("vat/", dados).href, quantidade: TOQUE_TELA ? 400 : 800, raio: 14, altura: [0.8, 9], tamanho: 0.45,
    // pontos onde a cena Unity tem borboletas (armadura borboleta), mais o entorno das letras
    centros: [[-150, -52, 185], [-150, -52, 185], [-26, 0.2, 77.1], [-118, 1.5, 26.5], [-131.9, -4.3, 37.5], [-26, 0.2, 41.7], [-131.8, -48.3, 155.4],
      [-77, -4.3, 77.1], [-132.7, -4.3, 77.1], [-131.8, -48.3, 199.3], [-65.9, -52.1, 259.7], [-63.3, -2.6, 71.4], [-47.5, 0.2, 66.3], [-131.8, -48.3, 259.7], [-102.1, -52.1, 259.7]]
      .map((v) => new THREE.Vector3(...v)) })
    .then((E) => { cena.add(E.malha); animados.push(E.atualizar); })
    .catch((e) => console.warn("enxame", e));
  $("cargaTexto").textContent = "pronto";
  $("carga").classList.remove("visivel");

  const estado = Q.get("estado");
  if (estado === "jogo") { escolhido = +(Q.get("avatar") || 0); entrarNoJogo(); }
  else if (estado === "selecao") { tIntro = intro.fimDaViagem; abrirSelecao(); }
  else comecarIntro();
  window.__ok = 1;
}

async function prepararRegiao() {
  await prepararExperimentos().catch(erro => console.warn("laboratório", erro));
  if (!habilitarTemporarios) return;
  const [{ criarTemporarios }, { criarAcessos }] = await Promise.all([
    import("./fx/temporarios/index.js"), import("./fx/temporarios/acessos.js"),
  ]);
  const hud = $("hud");
  temporarios = criarTemporarios({
    cena, camera: cam, jogador, tela, hud, toque: TOQUE_TELA, pontoChao: chao, visivelDaCamera,
    estacao: estacaoEscultura, inicial: Q.get("efeito"), menu: (Q.get("painel") ?? modoTemporarios) === "1",
    acionarProximo: () => acessos?.acionarProximo(),
    ignorarPonteiro: evento => analog.id === evento.pointerId,
  });
  const origem = PONTO_LABORATORIO.clone();
  const nivel = chao(origem.x, origem.y + 4, origem.z, 12);
  if (nivel !== null) {
    origem.y = nivel;
    acessos = criarAcessos({
      cena, camera: cam, jogador, tela, hud, temporarios, origem,
      pontoChao: chao, visivelDaCamera, estacao: estacaoEscultura, toque: TOQUE_TELA,
    });
  }
  temporarios.mostrar(estado === "jogo");
  acessos?.mostrar(estado === "jogo");
}

async function prepararExperimentos() {
  const { x, y, z } = PONTO_LABORATORIO;
  const nivel = chao(x, y + 4, z, 12);
  if (nivel === null) return;
  if (["ondas", "base"].includes(modoAgua)) {
    const { criarPoca } = await import("./fx/poca-experimental.js");
    const poca = criarPoca({ centro: new THREE.Vector3(x + 0.6, nivel, z + 2.3), chao });
    if (poca) {
      ondasAgua?.registrar(poca, poca.material);
      cena.add(poca);
    }
  }
  if (["vento", "pisadas"].includes(modoCapim)) {
    const { criarVegetacao } = await import("./fx/vegetacao-reativa.js");
    vegetacao = criarVegetacao({
      centro: new THREE.Vector3(x - 2.45, nivel, z + 1.85), chao, quantidade: TOQUE_TELA ? 180 : 360, pisadas: modoCapim === "pisadas",
    });
    cena.add(vegetacao.malha);
  }
  if (["pecas", "pintar", "completa"].includes(modoEscultura)) {
    const [{ criarEstacao }, pecas, pintura] = await Promise.all([
      import("./fx/estacao-escultura.js"),
      modoEscultura === "pintar" ? null : import("./fx/pecas-escultura.js"),
      modoEscultura === "pecas" ? null : import("./fx/pintura-escultura.js"),
    ]);
    estacaoEscultura = await criarEstacao({
      carregador, ponto: new THREE.Vector3(x - 1.25, nivel, z + 4.55), tela, camera: cam, hud: $("hud"), chao,
      criarSeparacao: pecas?.criarSeparacao, criarPintura: pintura?.criarPintura, toque: TOQUE_TELA,
      controlesLivres: laboratorio,
    });
    if (estacaoEscultura) cena.add(estacaoEscultura.malha);
  }
}

function prepararMundo(raiz) {
  cena.add(raiz);
  raiz.updateMatrixWorld(true);
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry, ms = Array.isArray(o.material) ? o.material : [o.material];
    if (!g.attributes.normal) {
      g.computeVertexNormals();
      // terrenos exportados com o espelhamento Unity→glTF ficaram com a ordem dos triângulos invertida
      if (/terreno/i.test(o.name) && g.index) {
        const n = g.attributes.normal; let soma = 0;
        for (let i = 0; i < n.count; i += 97) soma += n.getY(i);
        if (soma < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals(); }
      }
    }
    // efeitos escritos pelo gpt-oss (IA local), trocados pelo nome do material da Unity
    const nm = ms[0].name || "";
    if (/^(lava|plasma|force field|lowpolywater)/i.test(nm)) {
      const fx = /^lava/i.test(nm) ? criarLava(ms[0]) : /^plasma/i.test(nm) ? criarPlasma(ms[0]) : /^force/i.test(nm) ? criarCampoDeForca(ms[0]) : criarAgua(ms[0]);
      if (/^force/i.test(nm) && fx.material.uniforms) { fx.material.uniforms.baseColor.value.multiplyScalar(0.18); fx.material.uniforms.fresnelColor.value.multiplyScalar(0.6); }
      if (/^lowpolywater/i.test(nm)) ondasAgua?.registrar(o, fx.material);
      o.material = fx.material; animados.push(fx.atualizar);
    }
    for (const m of ms) {
      if (m.alphaTest > 0 || m.transparent) m.side = THREE.DoubleSide;
      if (m.map) m.map.anisotropy = 4;
    }
    const nome = o.name + " " + (o.parent?.name || "");
    if (/domo_?\(1\)/i.test(nome)) { for (const m of ms) m.fog = false; o.renderOrder = -1; return; }
    if (/TEXTO-METAVERSO/i.test(nome)) alvoLetras = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
    if (o.isSkinnedMesh || ms.some((m) => m.transparent)) return;
    if (!g.index && g.attributes.position.count > 3e6) return;
    g.computeBoundsTree();
    solidos.push(o);
  });
  if (!alvoLetras) alvoLetras = new THREE.Vector3(-149.6, -50.4, 184.5);
}

function prepararAvatares(raiz) {
  raiz.updateMatrixWorld(true);
  const porChave = new Map();
  raiz.traverse((o) => { if (o.name) porChave.set(chave(o.name), o); });
  for (const av of AVATARES) {
    const interno = new THREE.Group();
    for (const n of av.nos) { const o = porChave.get(chave(n)); if (o) interno.attach(o); }
    interno.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) { m.side = THREE.DoubleSide; m.fog = true; }
    });
    const caixa = new THREE.Box3().setFromObject(interno), tam = caixa.getSize(new THREE.Vector3()), c = caixa.getCenter(new THREE.Vector3());
    const k = ALTURA / Math.max(tam.y, 1e-6);
    const meio = new THREE.Group(); meio.add(interno);
    interno.position.set(-c.x, -caixa.min.y, -c.z);
    meio.scale.setScalar(k);
    meio.rotation.y = Math.PI; // na Unity a frente olhava para -Z
    const modelo = new THREE.Group(); modelo.add(meio); modelo.name = av.nome;
    modelo.userData.raio = Math.max(tam.x, tam.z) * k * 0.5;
    modelos.push(modelo);
  }
}

// ---------------------------------------------------------------- estados
let estado = "carga", tIntro = 0, escolhido = 0, relogio = new THREE.Clock();
const mostrar = (id, sim = true) => $(id).classList.toggle("visivel", sim);

function comecarIntro() { estado = "intro"; tIntro = 0; mostrar("pular"); }
function chegouNasLetras() {
  if (estado !== "intro") return;
  estado = "toque"; mostrar("pular", false); mostrar("toque");
}
$("pular").onclick = (e) => { e.stopPropagation(); tIntro = intro.fimDaViagem; chegouNasLetras(); };
addEventListener("pointerdown", () => { if (estado === "toque") abrirSelecao(); });
addEventListener("keydown", (e) => { if (estado === "toque" && (e.key === "Enter" || e.key === " ")) abrirSelecao(); });

// pose da câmera na introdução: segue o trilho do Cinemachine e termina enquadrando as letras
const _p = new THREE.Vector3(), _f = new THREE.Vector3(), _u = new THREE.Vector3(), _m = new THREE.Matrix4();
const _qTrilho = new THREE.Quaternion(), _qAlvo = new THREE.Quaternion();
function poseIntro(t, saida) {
  const A = intro.amostras, i = Math.min(A.length - 2, Math.max(0, Math.floor(t * 30))), a = A[i], b = A[i + 1];
  const s = THREE.MathUtils.clamp(t * 30 - i, 0, 1);
  _p.fromArray(a.p).lerp(_u.fromArray(b.p), s);
  _f.fromArray(a.frente).lerp(_u.fromArray(b.frente), s).normalize();
  _u.fromArray(a.cima).lerp(new THREE.Vector3().fromArray(b.cima), s).normalize();
  // matriz de câmera: olha para -Z local, então o eixo Z é o oposto da frente
  _m.lookAt(_p, _p.clone().add(_f), _u); _qTrilho.setFromRotationMatrix(_m);
  _m.lookAt(_p, alvoLetras, THREE.Object3D.DEFAULT_UP); _qAlvo.setFromRotationMatrix(_m);
  const w = THREE.MathUtils.smoothstep(t, 1.5, intro.fimDaViagem);
  saida.position.copy(_p);
  saida.quaternion.copy(_qTrilho).slerp(_qAlvo, w);
}

// ---------------------------------------------------------------- seleção
const pontos = $("pontos");
AVATARES.forEach((_, i) => { const p = document.createElement("i"); p.onclick = () => mostrarAvatar(i); pontos.appendChild(p); });

let anguloPalco = 0, popPalco = 1, selecaoDoJogo = false;
function abrirSelecao() {
  const voltando = estado === "jogo";
  temporarios?.mostrar(false);
  acessos?.mostrar(false);
  selecaoDoJogo = voltando;
  estado = "selecao"; if (!voltando) { fovBase = 40; ajustarFov(); }
  mostrar("toque", false); mostrar("hud", false); mostrar("analogico", false); mostrar("botaoPulo", false);
  mostrar("selecao");
  $("escolher").textContent = voltando ? "TROCAR" : "ENTRAR";
  mostrarAvatar(escolhido);
}
function mostrarAvatar(i) {
  escolhido = (i + AVATARES.length) % AVATARES.length;
  giro.clear(); giro.add(modelos[escolhido]);
  modelos[escolhido].position.set(0, 0, 0); modelos[escolhido].rotation.set(0, 0, 0);
  $("nomeAvatar").textContent = AVATARES[escolhido].nome;
  $("descAvatar").textContent = AVATARES[escolhido].desc;
  [...pontos.children].forEach((p, j) => p.classList.toggle("atual", j === escolhido));
  popPalco = 0.82;
}
$("antes").onclick = () => mostrarAvatar(escolhido - 1);
$("depois").onclick = () => mostrarAvatar(escolhido + 1);
$("escolher").onclick = () => entrarNoJogo();
addEventListener("keydown", (e) => {
  if (estado !== "selecao") return;
  if (e.key === "ArrowLeft") mostrarAvatar(escolhido - 1);
  if (e.key === "ArrowRight") mostrarAvatar(escolhido + 1);
  if (e.key === "Enter") entrarNoJogo();
});
// arrastar no palco gira o personagem; um gesto rápido troca
{
  let x0 = null, t0 = 0, a0 = 0;
  const pal = $("palco");
  pal.addEventListener("pointerdown", (e) => { x0 = e.clientX; t0 = performance.now(); a0 = anguloPalco; pal.setPointerCapture(e.pointerId); });
  pal.addEventListener("pointermove", (e) => { if (x0 !== null) anguloPalco = a0 + (e.clientX - x0) * 0.012; });
  pal.addEventListener("pointerup", (e) => {
    const dx = e.clientX - x0, dt = performance.now() - t0; x0 = null;
    if (Math.abs(dx) > 60 && dt < 280) mostrarAvatar(escolhido + (dx < 0 ? 1 : -1));
  });
}

function desenharPalco() {
  const ret = $("palco").getBoundingClientRect();
  if (ret.width < 10 || ret.height < 10) return;
  const H = innerHeight;
  const x = ret.left, y = H - ret.bottom, w = ret.width, h = ret.height;
  camPalco.aspect = w / h;
  const meia = THREE.MathUtils.degToRad(camPalco.fov / 2);
  const alturaVisivel = ALTURA * 1.32;
  let d = (alturaVisivel / 2) / Math.tan(meia);
  if (camPalco.aspect < 0.62) d /= camPalco.aspect / 0.62; // tela estreita: afasta para caber a largura
  camPalco.position.set(0, ALTURA * 0.52, d); camPalco.lookAt(0, ALTURA * 0.5, 0);
  camPalco.updateProjectionMatrix();
  r.autoClear = false; r.clearDepth();
  r.setScissorTest(true); r.setScissor(x, y, w, h); r.setViewport(x, y, w, h);
  r.render(palco, camPalco);
  r.setScissorTest(false); r.setViewport(0, 0, innerWidth, innerHeight); r.autoClear = true;
}

// ---------------------------------------------------------------- jogo
const jogador = new THREE.Group(); cena.add(jogador);
const vel = new THREE.Vector3();
let noChao = false, guinada = 0, inclinacao = 0.28, distCam = 5.5, passo = 0, primeiraVez = true;
const camAlvo = new THREE.Vector3(), camPos = new THREE.Vector3();
const ray = new THREE.Raycaster(); ray.firstHitOnly = true;
const vetorVisao = new THREE.Vector3();

function visivelDaCamera(ponto) {
  vetorVisao.subVectors(ponto, cam.position);
  const distancia = vetorVisao.length();
  if (distancia <= 0.17) return true;
  ray.set(cam.position, vetorVisao.multiplyScalar(1 / distancia));
  ray.far = distancia - 0.15;
  return ray.intersectObjects(solidos, false).length === 0;
}

function entrarNoJogo() {
  mostrar("selecao", false); mostrar("toque", false); mostrar("pular", false);
  jogador.clear(); jogador.add(modelos[escolhido]);
  modelos[escolhido].position.set(0, 0, 0); modelos[escolhido].rotation.set(0, 0, 0);
  if (primeiraVez) {
    jogador.position.copy(SPAWN);
    const y = chao(SPAWN.x, SPAWN.y + 4, SPAWN.z, 40); if (y !== null) jogador.position.y = y;
    guinada = Math.PI * 0.82; jogador.rotation.y = Math.atan2(alvoLetras.x - SPAWN.x, alvoLetras.z - SPAWN.z); vel.set(0, 0, 0);
    camPos.set(0, 0, 0); primeiraVez = false;
  }
  estado = "jogo"; fovBase = 55; ajustarFov();
  mostrar("hud"); if (TOQUE_TELA) mostrar("botaoPulo");
  temporarios?.mostrar(true);
  acessos?.mostrar(true);
  const dica = $("dica");
  dica.textContent = TOQUE_TELA ? "arraste à esquerda para andar · à direita para olhar" : "WASD para andar · arraste para olhar · espaço pula · shift corre";
  if (habilitarTemporarios) dica.textContent += TOQUE_TELA ? " · toque nos objetos sinalizados" : " · clique ou use E perto dos objetos sinalizados";
  dica.style.opacity = 1; setTimeout(() => (dica.style.opacity = 0), 6000);
}
$("trocar").onclick = () => abrirSelecao();

function chao(x, y, z, alcance) {
  ray.set(new THREE.Vector3(x, y, z), new THREE.Vector3(0, -1, 0)); ray.far = alcance;
  const h = ray.intersectObjects(solidos, false)[0];
  return h ? h.point.y : null;
}

// ---- entrada
const tecla = {};
addEventListener("keydown", (e) => {
  if (e.target?.closest?.("input, select, textarea, [contenteditable=true]")) return;
  if (e.code === "Space" && e.target?.closest?.("button")) return;
  tecla[e.code] = true;
  if (e.code === "Space" && estado === "jogo") querPular = true;
});
addEventListener("keyup", (e) => { tecla[e.code] = false; });
let querPular = false;
$("botaoPulo").addEventListener("pointerdown", (e) => { e.stopPropagation(); querPular = true; });

const analog = { id: null, x0: 0, y0: 0, v: new THREE.Vector2() };
const olhares = new Map();
const pad = $("analogico"), bolinha = pad.querySelector("i");
tela.addEventListener("pointerdown", (e) => {
  if (estado !== "jogo") return;
  tela.setPointerCapture(e.pointerId);
  if (estacaoEscultura?.iniciarPonteiro(e)) return;
  acessos?.apontarInicio(e);
  if (e.pointerType === "touch" && e.clientX < innerWidth * 0.45 && analog.id === null) {
    analog.id = e.pointerId; analog.x0 = e.clientX; analog.y0 = e.clientY; analog.v.set(0, 0);
    pad.style.left = e.clientX + "px"; pad.style.top = e.clientY + "px"; mostrar("analogico");
    bolinha.style.transform = "";
  } else olhares.set(e.pointerId, { x: e.clientX, y: e.clientY });
});
tela.addEventListener("pointermove", (e) => {
  if (estacaoEscultura?.moverPonteiro(e)) return;
  acessos?.apontarMovimento(e);
  if (e.pointerId === analog.id) {
    const dx = e.clientX - analog.x0, dy = e.clientY - analog.y0, R = 50, m = Math.hypot(dx, dy), k = m > R ? R / m : 1;
    analog.v.set((dx * k) / R, (dy * k) / R);
    bolinha.style.transform = `translate(${dx * k}px,${dy * k}px)`;
    return;
  }
  const o = olhares.get(e.pointerId); if (!o) return;
  const s = e.pointerType === "touch" ? 0.0065 : 0.0045;
  guinada -= (e.clientX - o.x) * s; inclinacao = THREE.MathUtils.clamp(inclinacao + (e.clientY - o.y) * s, -0.5, 1.2);
  o.x = e.clientX; o.y = e.clientY;
});
const soltar = (e) => {
  estacaoEscultura?.soltarPonteiro(e);
  acessos?.apontarFim(e);
  if (e.pointerId === analog.id) { analog.id = null; analog.v.set(0, 0); mostrar("analogico", false); }
  olhares.delete(e.pointerId);
};
tela.addEventListener("pointerup", soltar); tela.addEventListener("pointercancel", soltar);
tela.addEventListener("lostpointercapture", soltar);
tela.addEventListener("wheel", (e) => { distCam = THREE.MathUtils.clamp(distCam + e.deltaY * 0.004, 2.5, 12); }, { passive: true });

// ---- física simples: gravidade, chão por raio, paredes com deslize
const _dir = new THREE.Vector3(), _n = new THREE.Vector3(), _o = new THREE.Vector3(), _nm = new THREE.Matrix3();
function atualizarJogo(dt) {
  const mv = new THREE.Vector2(
    (tecla.KeyD || tecla.ArrowRight ? 1 : 0) - (tecla.KeyA || tecla.ArrowLeft ? 1 : 0),
    (tecla.KeyS || tecla.ArrowDown ? 1 : 0) - (tecla.KeyW || tecla.ArrowUp ? 1 : 0));
  if (analog.id !== null) mv.copy(analog.v);
  const forca = Math.min(1, mv.length());
  const correr = tecla.ShiftLeft || tecla.ShiftRight || (analog.id !== null && forca > 0.92);
  const movimento = temporarios?.movimento;
  const veloc = (correr ? 9 : 4.5) * forca * (movimento?.velocidade ?? 1);

  // direção no mundo relativa à câmera
  if (forca > 0.05) {
    const sn = Math.sin(guinada), cs = Math.cos(guinada);
    _dir.set(mv.x * cs + mv.y * sn, 0, -mv.x * sn + mv.y * cs).normalize();
    const alvoRot = Math.atan2(_dir.x, _dir.z);
    let d = alvoRot - jogador.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
    jogador.rotation.y += d * Math.min(1, dt * 12);
  } else _dir.set(0, 0, 0);

  // horizontal com paredes
  let passoH = _dir.clone().multiplyScalar(veloc * dt);
  if (passoH.lengthSq() > 0) {
    for (const altura of [0.5, 1.2]) {
      _o.copy(jogador.position); _o.y += altura;
      ray.set(_o, passoH.clone().normalize()); ray.far = passoH.length() + 0.45;
      const h = ray.intersectObjects(solidos, false)[0];
      if (h && h.face) {
        _nm.getNormalMatrix(h.object.matrixWorld);
        _n.copy(h.face.normal).applyMatrix3(_nm).normalize();
        if (Math.abs(_n.y) < 0.6) { _n.y = 0; _n.normalize(); passoH.addScaledVector(_n, -passoH.dot(_n)); }
      }
    }
    jogador.position.add(passoH);
  }

  // vertical
  if (querPular && noChao) { vel.y = 7.5 * (movimento?.impulso ?? 1); noChao = false; }
  querPular = false;
  vel.y -= 22 * dt * (movimento?.gravidade ?? 1);
  jogador.position.y += vel.y * dt;
  const y = chao(jogador.position.x, jogador.position.y + 1.2, jogador.position.z, 1.2 + (noChao ? 0.6 : 0.05) + Math.max(0, -vel.y * dt));
  if (y !== null && vel.y <= 0 && jogador.position.y <= y + (noChao ? 0.6 : 0.02)) { jogador.position.y = y; vel.y = 0; noChao = true; }
  else noChao = false;
  if (jogador.position.y < -400) { jogador.position.copy(SPAWN); const y2 = chao(SPAWN.x, SPAWN.y + 4, SPAWN.z, 40); if (y2 !== null) jogador.position.y = y2; vel.set(0, 0, 0); }

  // animação procedural: balanço ao andar, inclinação ao correr
  const modelo = jogador.children[0];
  if (modelo) {
    passo += dt * veloc * 2.2;
    const amp = noChao ? Math.min(1, veloc / 4.5) : 0;
    modelo.position.y = Math.abs(Math.sin(passo)) * 0.09 * amp + (noChao ? 0 : 0.05);
    modelo.rotation.z = Math.sin(passo) * 0.06 * amp;
    modelo.rotation.x = THREE.MathUtils.lerp(modelo.rotation.x, veloc / 9 * 0.18, dt * 8);
  }

  // câmera em terceira pessoa que não atravessa paredes
  camAlvo.copy(jogador.position); camAlvo.y += 1.55;
  const desejada = new THREE.Vector3(Math.sin(guinada) * Math.cos(inclinacao), Math.sin(inclinacao), Math.cos(guinada) * Math.cos(inclinacao));
  ray.set(camAlvo, desejada); ray.far = distCam;
  const h = ray.intersectObjects(solidos, false)[0];
  const dist = h ? Math.max(0.6, h.distance - 0.3) : distCam;
  const alvoPos = camAlvo.clone().addScaledVector(desejada, dist);
  if (camPos.lengthSq() === 0) camPos.copy(alvoPos); else camPos.lerp(alvoPos, Math.min(1, dt * 10));
  cam.position.copy(camPos); cam.lookAt(camAlvo);
}

// ---------------------------------------------------------------- laço
function quadro() {
  const dt = Math.min(0.05, relogio.getDelta()), t = relogio.elapsedTime;
  if (estado === "intro" || estado === "toque" || (estado === "selecao" && !selecaoDoJogo)) {
    if (estado === "intro") { tIntro += dt; if (tIntro >= intro.fimDaViagem) chegouNasLetras(); }
    poseIntro(Math.min(tIntro, intro.fimDaViagem), cam);
    if (estado !== "intro") { cam.rotateY(Math.sin(t * 0.35) * 0.012); cam.rotateX(Math.sin(t * 0.5) * 0.006); }
  }
  if (estado === "jogo") {
    temporarios?.atualizar(dt);
    atualizarJogo(dt);
    acessos?.atualizar(t);
  }
  vegetacao?.atualizar(t, estado === "jogo" ? jogador.position : null);
  estacaoEscultura?.atualizar(dt, estado === "jogo" ? jogador.position : null);
  ondasAgua?.atualizar(t, estado === "jogo" ? jogador.position : null);
  for (const a of animados) a(t);
  r.render(cena, cam);
  if (estado === "selecao") {
    popPalco += (1 - popPalco) * Math.min(1, dt * 10);
    if (!window.__congelar) anguloPalco += dt * 0.45;
    giro.rotation.y = anguloPalco; giro.scale.setScalar(popPalco);
    desenharPalco();
  }
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

iniciar().catch((e) => { $("cargaTexto").textContent = "erro ao carregar: " + e.message; console.error(e); });
window.jogo = { THREE, cena, cam, r, jogador, modelos, solidos, poseIntro: (t) => { tIntro = t; }, get estado() { return estado; }, get temporarios() { return temporarios; }, get acessos() { return acessos; }, abrirSelecao, entrarNoJogo, tecla, mostrarAvatar, girar: (a) => { anguloPalco = a; window.__congelar = 1; } };
