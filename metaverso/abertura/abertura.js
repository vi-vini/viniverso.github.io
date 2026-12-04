// Abertura do Metaverso V: a câmera chega às letras, "toque para começar", escolha do personagem
// e menu em placas 3D. Enquanto isso o Unity carrega por trás; ao jogar, a abertura chama o menu
// do Unity (B_Play e Select A1–A4) e se dissolve sobre o mundo.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as som from "./som.js";

const U = window.metaversoUnity;
const toque = matchMedia("(pointer: coarse)").matches;
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);

// IDs do Unity (VRAvatarManager / MenuController "Select A1..A4")
const AVATARES = [
  { id: 1, nome: "Plume", desc: "Plumas, galhos e um bico de pedra.", nos: ["espeto", "Cube", "Cube002", "Cube003", "Merged_c_persona", "Merged_c_persona_001"] },
  { id: 2, nome: "Golem", desc: "Guardião de pedra coberto de folhas.", nos: ["Folhas_high"] },
  { id: 3, nome: "Ojidu", desc: "Manto de terra e um portal no peito.", nos: ["personagem_metavers_1"] },
  { id: 4, nome: "Scorch", desc: "Feita de chama viva.", nos: ["muie_de_fogo5", "muie_de_fogo5_001", "muie_de_fogo5_002", "muie_de_fogo5_003", "muie_de_fogo5_004", "muie_de_fogo5_006", "muie_de_fogo5_007", "muie_de_fogo5_013"] },
];

const COR = {
  topo: new THREE.Color("#241c3d"),
  meio: new THREE.Color("#7d6aa8"),
  horizonte: new THREE.Color("#d8a48c"),
  chao: new THREE.Color("#6b4a33"),
  agua: new THREE.Color("#7fe0c3"),
  creme: new THREE.Color("#f4ecdf"),
};

// ---------- renderizador e cena ----------
const tela = $("abertura-cena");
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, toque ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 6000);

const ceu = new THREE.Mesh(
  new THREE.SphereGeometry(3000, 48, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { topo: { value: COR.topo }, meio: { value: COR.meio }, horizonte: { value: COR.horizonte }, chao: { value: COR.chao }, sol: { value: new THREE.Vector3(0.4, 0.12, 0.9).normalize() } },
    vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 topo, meio, horizonte, chao, sol; varying vec3 vDir;
      void main(){
        float h = vDir.y;
        vec3 c = mix(horizonte, meio, smoothstep(0.0, 0.28, h));
        c = mix(c, topo, smoothstep(0.22, 0.85, h));
        c = mix(c, chao * 0.8 + horizonte * 0.2, smoothstep(0.0, -0.25, h));
        float s = max(dot(vDir, sol), 0.0);
        c += vec3(1.0, 0.82, 0.62) * (pow(s, 48.0) * 0.9 + pow(s, 6.0) * 0.18);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
);
ceu.renderOrder = -1;
cena.add(ceu);

const hemi = new THREE.HemisphereLight("#cbb8f0", "#7a5236", 1.25);
const sol = new THREE.DirectionalLight("#ffd9b0", 2.4);
cena.add(hemi, sol, sol.target);

// ---------- carga ----------
const carregador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const [glbLetras, glbAvatares, intro] = await Promise.all([
  carregador.loadAsync("abertura/letras.glb"),
  carregador.loadAsync("abertura/avatares.glb"),
  fetch("abertura/intro.json").then((r) => r.json()),
  document.fonts.load("800 64px Archivo"),
  document.fonts.load("600 32px 'Hanken Grotesk'"),
]);

const letras = glbLetras.scene;
cena.add(letras);
// na escolha do personagem as letras escurecem para os personagens se destacarem
const matsLetras = [];
letras.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) matsLetras.push({ m, base: m.color.clone() }); });
let brilhoLetras = 1;
letras.updateMatrixWorld(true);
const caixa = new THREE.Box3().setFromObject(letras);
const C = caixa.getCenter(new THREE.Vector3());
const tam = caixa.getSize(new THREE.Vector3());
const L = Math.max(tam.x, tam.z);
const chaoY = caixa.min.y;

// quadro das letras: direção do texto e normal da face, a partir da malha
let malhaLetras = null;
letras.traverse((o) => { if (o.isMesh && !malhaLetras) malhaLetras = o; });
malhaLetras.geometry.computeBoundingBox();
const caixaLocal = malhaLetras.geometry.boundingBox;
const eixoTexto = new THREE.Vector3().setFromMatrixColumn(malhaLetras.matrixWorld, 0);
const escalaTexto = eixoTexto.length();
eixoTexto.normalize();
const tamLocal = caixaLocal.getSize(new THREE.Vector3());
const larguraLetras = tamLocal.x * escalaTexto;
const alturaLetras = tam.y;

// referência da câmera: o fim da viagem da intro do Unity
const A = intro.amostras;
const fim = A[A.length - 1];
const P0 = new THREE.Vector3(...fim.p);
const F0 = new THREE.Vector3(...fim.frente).normalize();
// a câmera olha de frente para as letras: frenteH é a normal da face, apontando da câmera para as letras
const frenteH = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), eixoTexto).setY(0).normalize();
if (frenteH.dot(new THREE.Vector3().subVectors(C, P0)) < 0) frenteH.negate();
const direita = new THREE.Vector3().crossVectors(frenteH, new THREE.Vector3(0, 1, 0)).normalize();
if (direita.dot(eixoTexto) < 0) eixoTexto.negate();
const dCam = P0.distanceTo(C);

// chão e névoa na escala da cena
cena.fog = new THREE.FogExp2(COR.horizonte.clone().lerp(COR.meio, 0.35), 0.55 / (dCam * 9));
function texturaRadial(paradas, tam = 512) {
  const c = document.createElement("canvas"); c.width = c.height = tam;
  const g = c.getContext("2d"), r = g.createRadialGradient(tam / 2, tam / 2, 0, tam / 2, tam / 2, tam / 2);
  for (const [o, cor] of paradas) r.addColorStop(o, cor);
  g.fillStyle = r; g.fillRect(0, 0, tam, tam);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// chão de terra: claro em volta das letras, escurecendo até a névoa
const chao = new THREE.Mesh(new THREE.CircleGeometry(dCam * 60, 96), new THREE.MeshStandardMaterial({
  roughness: 1, map: texturaRadial([[0, "#b98f6c"], [0.012, "#a77c5b"], [0.05, "#7b583f"], [0.3, "#5f4331"], [1, "#4b3427"]], 1024),
}));
chao.rotation.x = -Math.PI / 2;
chao.position.set(C.x, chaoY - dCam * 0.004, C.z);
cena.add(chao);
sol.position.copy(C).add(new THREE.Vector3(-0.5, 0.7, -0.6).multiplyScalar(dCam * 3));
sol.target.position.copy(C);
ceu.material.uniforms.sol.value.copy(sol.position).sub(C).normalize();

// pólen: pontos que sobem devagar em volta das letras
const POLEN = toque ? 260 : 520;
const posPolen = new Float32Array(POLEN * 3);
const velPolen = new Float32Array(POLEN);
const raioPolen = dCam * 1.4;
for (let i = 0; i < POLEN; i++) {
  posPolen[i * 3] = C.x + (Math.random() - 0.5) * raioPolen * 2;
  posPolen[i * 3 + 1] = chaoY + Math.random() * dCam * 0.8;
  posPolen[i * 3 + 2] = C.z + (Math.random() - 0.5) * raioPolen * 2;
  velPolen[i] = 0.3 + Math.random() * 0.7;
}
const geoPolen = new THREE.BufferGeometry();
geoPolen.setAttribute("position", new THREE.BufferAttribute(posPolen, 3));
const spritePolen = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,240,215,1)"); r.addColorStop(0.35, "rgba(255,225,190,0.45)"); r.addColorStop(1, "rgba(255,220,180,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const polen = new THREE.Points(geoPolen, new THREE.PointsMaterial({ size: dCam * 0.012, map: spritePolen, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
cena.add(polen);

// ---------- personagens em pedestais ----------
// os personagens ficam numa fileira diante das letras; com metade da altura delas e a câmera baixa,
// as letras aparecem atrás e acima das cabeças
const ALTURA_AV = alturaLetras * 0.5;
const baseSel = C.clone().addScaledVector(frenteH, -alturaLetras * 2.6);
baseSel.y = chaoY;
const ESP = ALTURA_AV * 1.65;
const pedraMat = new THREE.MeshStandardMaterial({ color: "#d9cfc2", roughness: 0.42, metalness: 0.02 });
const sombraMat = new THREE.MeshBasicMaterial({ map: texturaRadial([[0, "rgba(30,15,10,0.55)"], [0.5, "rgba(30,15,10,0.25)"], [1, "rgba(30,15,10,0)"]], 128), transparent: true, depthWrite: false });
const personagens = AVATARES.map((av, i) => {
  const grupo = new THREE.Group();
  const corpo = new THREE.Group();
  for (const nome of av.nos) {
    const no = glbAvatares.scene.getObjectByName(nome);
    if (no) { no.updateWorldMatrix(true, false); const c = no.clone(); c.matrixAutoUpdate = false; c.matrix.copy(no.matrixWorld); corpo.add(c); }
  }
  corpo.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(corpo);
  const s = ALTURA_AV / Math.max(1e-6, bx.getSize(new THREE.Vector3()).y);
  const ctr = bx.getCenter(new THREE.Vector3());
  const ajuste = new THREE.Group();
  ajuste.add(corpo);
  corpo.matrixAutoUpdate = false;
  corpo.matrix.makeTranslation(-ctr.x, -bx.min.y, -ctr.z);
  ajuste.scale.setScalar(s);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(ALTURA_AV * 0.36, ALTURA_AV * 0.4, ALTURA_AV * 0.12, 48), pedraMat);
  pedestal.position.y = ALTURA_AV * 0.06;
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(ALTURA_AV * 1.3, ALTURA_AV * 1.3), sombraMat);
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = ALTURA_AV * 0.004; grupo.add(sombra);
  ajuste.position.y = ALTURA_AV * 0.12;
  grupo.add(pedestal, ajuste);
  const x = (i - (AVATARES.length - 1) / 2) * ESP;
  grupo.position.copy(baseSel).addScaledVector(direita, x);
  grupo.lookAt(grupo.position.clone().addScaledVector(frenteH, -1));
  grupo.userData = { av, ajuste, i };
  grupo.visible = false;
  cena.add(grupo);
  return grupo;
});
const luzSel = new THREE.SpotLight("#fff1dc", 0, ALTURA_AV * 8, 0.42, 0.6, 1.2);
cena.add(luzSel, luzSel.target);

// ---------- placas 3D (menu) ----------
function texturaPlaca(w, h, desenhar) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = Math.round(1024 * h / w);
  desenhar(c.getContext("2d"), c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function icone(g, tipo, x, y, r, cor) {
  g.save(); g.translate(x, y); g.strokeStyle = cor; g.fillStyle = cor; g.lineWidth = r * 0.14; g.lineCap = "round"; g.lineJoin = "round";
  if (tipo === "jogar") { g.beginPath(); g.moveTo(-r * 0.42, -r * 0.6); g.lineTo(r * 0.62, 0); g.lineTo(-r * 0.42, r * 0.6); g.closePath(); g.fill(); }
  if (tipo === "opcoes") { for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(-r * 0.7, k * r * 0.5); g.lineTo(r * 0.7, k * r * 0.5); g.stroke(); g.beginPath(); g.arc((k * 0.4) * r, k * r * 0.5, r * 0.17, 0, 7); g.fill(); } }
  if (tipo === "extras") { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.28 : r * 0.72; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); }
  if (tipo === "comojogar") { g.beginPath(); g.arc(0, 0, r * 0.62, 0, 7); g.stroke(); g.beginPath(); g.arc(-r * 0.12, -r * 0.1, r * 0.24, 0, 7); g.fill(); }
  g.restore();
}
const PLACAS = [
  { chave: "jogar", titulo: "Jogar", sub: "Entrar na galeria", cor: "#7fe0c3", tinta: "#13201c", col: 0, lin: 0, larg: 2 },
  { chave: "opcoes", titulo: "Opções", sub: "Som e sensores", cor: "#b7a6e0", tinta: "#1c1530", col: 2, lin: 0, larg: 1 },
  { chave: "extras", titulo: "Extras", sub: "Equipe e apoio", cor: "#e6b28f", tinta: "#2b170c", col: 0, lin: 1, larg: 1 },
  { chave: "comojogar", titulo: "Como jogar", sub: "Comandos", cor: "#f1e7d6", tinta: "#22180f", col: 1, lin: 1, larg: 2 },
];
const grupoMenu = new THREE.Group();
grupoMenu.visible = false;
cena.add(grupoMenu);
const U_PLACA = dCam * 0.09; // unidade da grade
const placas = PLACAS.map((p) => {
  const w = U_PLACA * p.larg - U_PLACA * 0.08, h = U_PLACA * 0.92 - U_PLACA * 0.08, d = U_PLACA * 0.07;
  const corpo = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, d * 0.45), new THREE.MeshStandardMaterial({ color: p.cor, roughness: 0.38, metalness: 0.03, emissive: p.cor, emissiveIntensity: 0.0 }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
    transparent: true, roughness: 0.6,
    map: texturaPlaca(w, h, (g, W, H) => {
      const m = H * 0.13, estreita = p.larg === 1;
      g.fillStyle = p.tinta; g.textBaseline = "alphabetic";
      g.font = `800 ${Math.round(H * (estreita ? 0.17 : 0.2))}px Archivo`;
      g.fillText(p.titulo, m, m + H * 0.17);
      g.globalAlpha = 0.7; g.font = `600 ${Math.round(H * (estreita ? 0.1 : 0.115))}px 'Hanken Grotesk'`;
      g.fillText(p.sub, m, m + H * 0.33);
      g.globalAlpha = 0.9; icone(g, p.chave, W - m - H * 0.15, H - m - H * 0.15, H * (estreita ? 0.15 : 0.19), p.tinta);
    }),
  }));
  face.position.z = d / 2 + d * 0.02;
  const placa = new THREE.Group();
  const interno = new THREE.Group();
  interno.add(corpo, face);
  placa.add(interno);
  placa.userData = { ...p, w, h, interno, corpo, alvo: 0, atual: 0, inclX: 0, inclY: 0 };
  grupoMenu.add(placa);
  return placa;
});
function posicionarMenu() {
  // grade de 3 colunas x 2 linhas, centrada; o grupo fica no ponto de vista da câmera do menu
  for (const placa of placas) {
    const p = placa.userData;
    const x = (p.col + p.larg / 2 - 1.5) * U_PLACA;
    const y = (0.5 - p.lin) * U_PLACA * 0.92;
    placa.position.set(x, y, 0);
  }
}
posicionarMenu();

// ---------- painel 3D com interface desenhada (Opções, Extras, Como jogar) ----------
// o painel muda de formato com a tela: largo no computador, alto no celular em pé
let PAINEL_W = 0, PAINEL_H = 0, retrato = false;
const canvasPainel = document.createElement("canvas");
const gp = canvasPainel.getContext("2d");
const texPainel = new THREE.CanvasTexture(canvasPainel);
texPainel.colorSpace = THREE.SRGBColorSpace; texPainel.anisotropy = 8;
const painel = new THREE.Group();
const corpoPainel = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: "#efe6d6", roughness: 0.5 }));
const facePainel = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ map: texPainel, transparent: true, roughness: 0.7 }));
facePainel.position.z = U_PLACA * 0.031;
painel.add(corpoPainel, facePainel);
painel.visible = false;
cena.add(painel);
function formatoPainel() {
  const r = camera.aspect < 0.85;
  if (PAINEL_W && r === retrato) return;
  retrato = r;
  PAINEL_W = U_PLACA * (retrato ? 1.9 : 3.1);
  PAINEL_H = U_PLACA * (retrato ? 2.85 : 1.95);
  corpoPainel.geometry.dispose(); facePainel.geometry.dispose();
  corpoPainel.geometry = new RoundedBoxGeometry(PAINEL_W, PAINEL_H, U_PLACA * 0.06, 5, U_PLACA * 0.05);
  facePainel.geometry = new THREE.PlaneGeometry(PAINEL_W, PAINEL_H);
  canvasPainel.width = retrato ? 1400 : 2048;
  canvasPainel.height = Math.round(canvasPainel.width * PAINEL_H / PAINEL_W);
  texPainel.dispose();
}
const imagens = {};
for (const nome of ["logos-realizacao", "logos-apoio"]) { const im = new Image(); im.src = `abertura/${nome}.webp`; imagens[nome] = im; im.onload = () => painelAtual && desenharPainel(); }

let painelAtual = null, paginaExtras = 0, itensPainel = [];
const CREDITOS = [
  ["Coordenação", "Aquiles Medeiros Filgueira Burlamaqui", "Laurita Ricardo de Salles"],
  ["Programação", "Francisco Wellynson Caminha Ferreira", "Emanuel Alisson Meneses Pereira"],
  ["Direção de arte e generalista 3D", "Vinícius Fernandes Camilo de Lima"],
  ["Modelagem 3D", "Carlos Garibaldi Soares de Araújo", "Giulia Sampaio de Souza", "Leandro Augusto Saldanha de Azevedo", "Luana de Carvalho Alves", "Maria Luiza Souza de Sá", "Samirah Soares Noga"],
  ["Ilustração de conceito", "Matheus Vinícius Lemos de Souza"],
  ["Design de interfaces", "Luana de Carvalho Alves"],
  ["Levantamento local em Marabá", "Luca Eduardo Lima Meirelles"],
  ["Trilha sonora", "Renam Valcácio da Silva", "Leonardo Meneses Pereira"],
  ["Divulgação", "Matheus Vinícius Lemos de Souza", "Icaro Moura dos Santos"],
  ["Apoio", "Alan Dionísio Peixoto Nogueira", "Eduardo Lira da Silva Filho", "Francisco Wellyson Caminha Ferreira", "Lucas Leal", "Rinaldo Tavares da Silva Filho"],
  ["Demais membros docentes", "Rodrigo Montandon Born", "José Guilherme Santa Rosa", "Mariana do Vale Gomes"],
];
function desenharPainel() {
  const W = canvasPainel.width, H = canvasPainel.height, g = gp;
  g.clearRect(0, 0, W, H);
  itensPainel = [];
  // u: unidade de tipo; no painel alto o texto escala pela largura
  const u = retrato ? W * 1.02 : H, m = retrato ? W * 0.08 : W * 0.06;
  const colunas = retrato ? 1 : 2, largCol = (W - 2 * m) / colunas;
  const tinta = "#22180f", suave = "rgba(34,24,15,0.7)", verde = "#1f6f5c";
  const fonte = (peso, f, fam = "'Hanken Grotesk'") => `${peso} ${Math.round(u * f)}px ${fam}`;
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  const titulo = (t) => { g.fillStyle = tinta; g.font = fonte(800, 0.085, "Archivo"); g.fillText(t, m, m + u * 0.07); };
  const paragrafo = (texto, x, y, larg, f, cor) => {
    g.font = fonte(400, f); g.fillStyle = cor; const linhas = quebrar(g, texto, larg);
    linhas.forEach((l, k) => g.fillText(l, x, y + k * u * f * 1.35)); return y + linhas.length * u * f * 1.35;
  };
  if (painelAtual === "opcoes") {
    titulo("Opções");
    const vol = window.__metaversoVolume ? window.__metaversoVolume.valor : 1;
    let y = m + u * 0.28; const x0 = m, x1 = W - m;
    g.font = fonte(600, 0.05); g.fillStyle = tinta; g.fillText("Volume geral", x0, y);
    g.fillStyle = suave; g.textAlign = "right"; g.fillText(Math.round(vol * 100) + "%", x1, y); g.textAlign = "left";
    const yb = y + u * 0.07, alt = u * 0.022;
    g.fillStyle = "rgba(34,24,15,0.14)"; g.beginPath(); g.roundRect(x0, yb, x1 - x0, alt, alt / 2); g.fill();
    g.fillStyle = "#3aa58a"; g.beginPath(); g.roundRect(x0, yb, Math.max(alt, (x1 - x0) * vol), alt, alt / 2); g.fill();
    g.beginPath(); g.arc(x0 + (x1 - x0) * vol, yb + alt / 2, u * 0.036, 0, 7); g.fillStyle = verde; g.fill();
    itensPainel.push({ x: x0, y: yb - u * 0.06, w: x1 - x0, h: alt + u * 0.12, arrastar: (v) => { if (window.__metaversoVolume) window.__metaversoVolume.valor = v; desenharPainel(); } });
    y = yb + u * 0.24;
    g.font = fonte(600, 0.05); g.fillStyle = tinta; g.fillText("Giroscópio", x0, y);
    const est = giroscopio.estado;
    y = paragrafo(est === "permitido" ? "Liberado. No jogo, toque no botão do giroscópio para olhar movendo o celular." :
      est === "sem" ? (toque ? "Este aparelho não tem giroscópio disponível no navegador." : "Disponível no celular: no jogo, um botão liga o olhar pelo movimento do aparelho.") :
      est === "negado" ? "O navegador recusou o acesso. Libere o sensor nas configurações do site." :
      "Libere o sensor para olhar em volta movendo o aparelho.", x0, y + u * 0.075, x1 - x0, 0.04, suave);
    if (est === "pendente") {
      const bh = u * 0.1, bw = Math.min(x1 - x0, u * 0.62), by = y + u * 0.03;
      g.fillStyle = verde; g.beginPath(); g.roundRect(x0, by, bw, bh, bh / 2); g.fill();
      g.fillStyle = "#f4ecdf"; g.font = fonte(700, 0.042); g.textAlign = "center"; g.fillText("Liberar sensor", x0 + bw / 2, by + bh * 0.64); g.textAlign = "left";
      itensPainel.push({ x: x0, y: by, w: bw, h: bh, clicar: () => giroscopio.pedir().then(desenharPainel) });
    }
  } else if (painelAtual === "extras") {
    const paginas = ["Equipe Metaverso V", "Equipe Metaverso V", "Realização e apoio", "Apoio e parcerias"];
    titulo(paginas[paginaExtras]);
    g.fillStyle = suave; g.font = fonte(500, 0.036);
    if (retrato) g.fillText(`${paginaExtras + 1} de 4`, m, m + u * 0.14);
    else { g.textAlign = "right"; g.fillText(`${paginaExtras + 1} de 4`, W - m, m + u * 0.065); g.textAlign = "left"; }
    if (paginaExtras < 2) {
      const grupo = paginaExtras === 0 ? CREDITOS.slice(0, 4) : CREDITOS.slice(4);
      const cols = Array.from({ length: colunas }, () => []);
      const total = grupo.reduce((n, c) => n + c.length + 0.6, 0); let conta = 0;
      for (const c of grupo) { cols[Math.min(colunas - 1, Math.floor(conta / (total / colunas)))].push(c); conta += c.length + 0.6; }
      const fT = retrato ? 0.042 : 0.038, fN = retrato ? 0.04 : 0.035, passo = u * (retrato ? 0.054 : 0.049);
      cols.forEach((col, ci) => {
        let y = m + u * 0.22; const x = m + ci * largCol;
        for (const [funcao, ...nomes] of col) {
          g.fillStyle = verde; g.font = fonte(700, fT); g.fillText(funcao, x, y); y += passo;
          g.fillStyle = tinta; g.font = fonte(400, fN);
          for (const n of nomes) { g.fillText(n, x, y); y += passo; }
          y += passo * 0.5;
        }
      });
    } else {
      const im = imagens[paginaExtras === 2 ? "logos-realizacao" : "logos-apoio"];
      if (im.complete && im.naturalWidth) {
        const area = { x: m, y: m + u * 0.14, w: W - 2 * m, h: H - m * 2 - u * 0.14 };
        const s = Math.min(area.w / im.naturalWidth, area.h / im.naturalHeight);
        g.drawImage(im, area.x + (area.w - im.naturalWidth * s) / 2, area.y + (area.h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
      }
    }
  } else if (painelAtual === "comojogar") {
    titulo("Como jogar");
    const blocos = [
      ["No computador", ["W A S D ou setas: andar.", "Joystick da direita: olhar em volta.", "Perto de uma escultura, aparece um botão para ativá-la."]],
      ["No celular", ["Joystick da esquerda: andar.", "Joystick da direita: olhar em volta.", "Botão do giroscópio: olhar movendo o aparelho."]],
    ];
    let yCol = m + u * 0.25;
    blocos.forEach(([cab, linhas], i) => {
      const x = m + (colunas === 2 ? i * largCol : 0); let y = colunas === 2 ? m + u * 0.25 : yCol;
      g.fillStyle = verde; g.font = fonte(700, 0.05); g.fillText(cab, x, y); y += u * 0.085;
      for (const l of linhas) y = paragrafo(l, x, y, largCol - m * 0.6, 0.042, tinta) + u * 0.03;
      yCol = y + u * 0.08;
    });
  }
  texPainel.needsUpdate = true;
}
function quebrar(g, texto, larg) {
  const palavras = texto.split(" "), linhas = []; let l = "";
  for (const p of palavras) { const t = l ? l + " " + p : p; if (g.measureText(t).width > larg && l) { linhas.push(l); l = p; } else l = t; }
  if (l) linhas.push(l);
  return linhas;
}

// ---------- giroscópio: o iPhone só libera o sensor depois de um toque ----------
const giroscopio = {
  estado: typeof DeviceOrientationEvent === "undefined" || !toque ? "sem" : (typeof DeviceOrientationEvent.requestPermission === "function" ? "pendente" : "permitido"),
  async pedir() {
    if (this.estado !== "pendente") return this.estado;
    try { this.estado = (await DeviceOrientationEvent.requestPermission()) === "granted" ? "permitido" : "negado"; }
    catch (e) { this.estado = "negado"; }
    return this.estado;
  },
};

// ---------- câmera: poses ----------
function fovPara(aspecto) {
  // mantém o enquadramento horizontal do Unity (40° na vertical em 16:9) também em tela em pé
  const tanH = Math.tan(THREE.MathUtils.degToRad(20)) * (16 / 9);
  return Math.min(78, Math.max(40, THREE.MathUtils.radToDeg(2 * Math.atan(tanH / aspecto))));
}
const CIMA = new THREE.Vector3(0, 1, 0);
const tanV = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
const tanH = () => tanV() * camera.aspect;
// pose de frente para as letras, com folga; "subir" leva as letras para cima na tela (fração da meia altura)
function poseLetras(folga, subir) {
  const dist = Math.max((larguraLetras * folga / 2) / tanH(), (alturaLetras * folga * 2.4 / 2) / tanV());
  const desce = new THREE.Vector3(0, -subir * tanV() * dist, 0);
  return { pos: C.clone().addScaledVector(frenteH, -dist).add(desce), alvo: C.clone().add(desce), dist };
}
const poseInicio = () => poseLetras(camera.aspect < 0.85 ? 1.16 : 1.25, 0.12);
const poseMenu = () => poseLetras(1.32, 0.5);
function poseSelecao(i) {
  const p = personagens[i].position;
  const alvo = p.clone().add(new THREE.Vector3(0, ALTURA_AV * 0.78, 0));
  return { pos: p.clone().addScaledVector(frenteH, -ALTURA_AV * 3.3).add(new THREE.Vector3(0, ALTURA_AV * 0.42, 0)), alvo };
}
// coloca um objeto de frente para a câmera de uma pose, ocupando uma fração da tela
function encaixar(obj, pose, largura, altura, fracL, fracA, yTela, limite) {
  const dir = new THREE.Vector3().subVectors(pose.alvo, pose.pos).normalize();
  let d = Math.max((largura / fracL) / (2 * tanH()), (altura / fracA) / (2 * tanV()));
  let s = 1;
  if (limite && d > limite) { s = limite / d; d = limite; }
  const m = new THREE.Matrix4().lookAt(pose.pos, pose.alvo, CIMA);
  const cimaCam = new THREE.Vector3().setFromMatrixColumn(m, 1);
  obj.quaternion.setFromRotationMatrix(m);
  obj.position.copy(pose.pos).addScaledVector(dir, d).addScaledVector(cimaCam, yTela * tanV() * d);
  obj.scale.setScalar(s);
}

const cam = { pos: P0.clone(), alvo: P0.clone().add(F0), dePos: new THREE.Vector3(), deAlvo: new THREE.Vector3(), paraPos: new THREE.Vector3(), paraAlvo: new THREE.Vector3(), t: 1, dur: 1.4 };
function irPara(pose, dur = 1.5) {
  cam.dePos.copy(cam.pos); cam.deAlvo.copy(cam.alvo);
  cam.paraPos.copy(pose.pos); cam.paraAlvo.copy(pose.alvo);
  cam.t = 0; cam.dur = calmo ? 0.01 : dur;
}
const suave = (x) => x * x * x * (x * (x * 6 - 15) + 10);

// ---------- estado e interface 2D ----------
let estado = "intro", tIntro = 0, escolhido = 0;
const legenda = $("legenda"), nav = $("acessivel");
function el(tag, attrs = {}, texto) { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e[k] = v; if (texto !== undefined) e.textContent = texto; return e; }

function mostrarLegenda() {
  legenda.replaceChildren(); nav.replaceChildren();
  if (estado === "inicio") {
    const b = el("button", { className: "chamada", onclick: comecar }, toque ? "Toque para começar" : "Clique para começar");
    legenda.append(b);
  } else if (estado === "selecao") {
    const av = AVATARES[escolhido];
    legenda.append(
      el("div", { className: "nome" }, av.nome),
      el("p", { className: "desc" }, av.desc),
      (() => {
        const linha = el("div", { className: "linha" });
        linha.append(
          el("button", { className: "botao redondo", ariaLabel: "Personagem anterior", onclick: () => escolher(escolhido - 1) }, "‹"),
          el("button", { className: "botao principal", onclick: confirmarPersonagem }, `Escolher ${av.nome}`),
          el("button", { className: "botao redondo", ariaLabel: "Próximo personagem", onclick: () => escolher(escolhido + 1) }, "›"),
        );
        return linha;
      })(),
    );
  } else if (estado === "menu") {
    legenda.append(el("div", { className: "dica" }, `${AVATARES[escolhido].nome} escolhido · `), );
    legenda.firstChild.append(el("button", { className: "botao", style: "min-height:36px;padding:0 14px;font-size:14px", onclick: () => entrarSelecao() }, "Trocar"));
    for (const p of PLACAS) nav.append(el("button", { onclick: () => acionar(p.chave) }, p.titulo));
  } else if (estado === "painel") {
    const linha = el("div", { className: "linha" });
    if (painelAtual === "extras") {
      linha.append(el("button", { className: "botao redondo", ariaLabel: "Página anterior", onclick: () => { paginaExtras = (paginaExtras + 3) % 4; desenharPainel(); } }, "‹"));
    }
    linha.append(el("button", { className: "botao", onclick: voltarMenu }, "Voltar"));
    if (painelAtual === "extras") {
      linha.append(el("button", { className: "botao redondo", ariaLabel: "Próxima página", onclick: () => { paginaExtras = (paginaExtras + 1) % 4; desenharPainel(); } }, "›"));
    }
    legenda.append(linha);
  } else if (estado === "entrando") {
    legenda.append(el("div", { className: "chamada", id: "entrando-texto" }, "Abrindo a galeria"));
  }
}

function comecar() {
  if (estado !== "inicio") return;
  giroscopio.pedir(); // aproveita o toque: no iPhone o sensor só libera aqui
  som.efeito.comecar();
  entrarSelecao();
}
function entrarSelecao() {
  estado = "selecao";
  grupoMenu.visible = false;
  for (const p of personagens) p.visible = true;
  escolher(escolhido, true);
}
function escolher(i, primeira) {
  const antes = escolhido;
  escolhido = (i + AVATARES.length) % AVATARES.length;
  if (!primeira && antes !== escolhido) som.efeito.trocar();
  som.tocar(AVATARES[escolhido].id, primeira ? 1.8 : 0.9);
  som.preCarregar(AVATARES[(escolhido + 1) % AVATARES.length].id);
  irPara(poseSelecao(escolhido), primeira ? 1.8 : 0.9);
  mostrarLegenda();
}
function confirmarPersonagem() {
  estado = "menu";
  som.efeito.escolher();
  som.tocar("ambiente", 2);
  // o menu fica entre a câmera e as letras, virado para a câmera
  const pose = poseMenu();
  encaixar(grupoMenu, pose, U_PLACA * 3, U_PLACA * 1.84, 0.84, 0.5, -0.36, pose.dist * 0.7);
  grupoMenu.visible = true;
  for (const p of personagens) p.visible = false;
  painel.visible = false;
  irPara(pose, 1.7);
  mostrarLegenda();
}
function voltarMenu() {
  som.efeito.apertar();
  painel.visible = false; painelAtual = null;
  estado = "menu"; grupoMenu.visible = true;
  irPara(poseMenu(), 1.1);
  mostrarLegenda();
}
function acionar(chave) {
  if (estado !== "menu") return;
  som.efeito.apertar();
  if (chave === "jogar") return jogar();
  painelAtual = chave; paginaExtras = 0;
  formatoPainel();
  const pose = poseMenu();
  encaixar(painel, pose, PAINEL_W, PAINEL_H, retrato ? 0.9 : 0.92, retrato ? 0.7 : 0.74, retrato ? 0.02 : 0.07, pose.dist * 0.6);
  grupoMenu.visible = false;
  painel.visible = true;
  estado = "painel";
  desenharPainel();
  irPara(pose, 0.6);
  mostrarLegenda();
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
// manda uma mensagem ao Unity e confere se o objeto existe (enquanto a cena carrega ele ainda não existe)
async function enviarQuandoExistir(objeto, metodo, limite = 30000) {
  const t0 = performance.now();
  for (;;) {
    let faltou = false;
    const ouvir = (t) => { if (t.includes("SendMessage") && t.includes(objeto) && /not found/i.test(t)) faltou = true; };
    window.__ouvintesUnity.push(ouvir);
    U.enviar(objeto, metodo);
    await dormir(350);
    window.__ouvintesUnity.splice(window.__ouvintesUnity.indexOf(ouvir), 1);
    if (!faltou || performance.now() - t0 > limite) return !faltou;
    await dormir(500);
  }
}

// Jogo sozinho: os dados do site ligam o modo offline do Photon (não há mais sala com quem joga no
// Meta Quest). O NetworkManager da cena pede JoinLobby, que não existe offline, e ficaria esperando na
// câmera de carregamento; aqui seguimos como se o lobby tivesse respondido. A árvore de crescimento
// avisa no console quando a sala (local) abriu, e aí o personagem já está na galeria.
async function entrarNaSala() {
  let entrou = false;
  const ouvir = (t) => { if (/Growth Tree state loaded/.test(t)) entrou = true; };
  window.__ouvintesUnity.push(ouvir);
  for (let tentativa = 0; tentativa < 8 && !entrou; tentativa++) {
    U.enviar("NetworkManager", "OnJoinedLobby");
    for (let k = 0; k < 6 && !entrou; k++) await dormir(250);
  }
  window.__ouvintesUnity.splice(window.__ouvintesUnity.indexOf(ouvir), 1);
  return entrou;
}

async function jogar() {
  estado = "entrando";
  mostrarLegenda();
  const texto = () => $("entrando-texto");
  const celular = window.__metaversoCelular;
  // No celular a galeria precisa de toda a memória: a cena 3D da abertura vira uma foto parada
  // e é apagada antes de o Unity começar. No computador ela segue animando enquanto carrega.
  if (celular) { liberarCena(); U.iniciar(); }
  else irPara(poseLetras(0.9, 0), 3.5);
  if (!U.instancia) {
    const tick = setInterval(() => {
      if (!texto()) return;
      texto().textContent = celular ? `Preparando a galeria ${Math.round(U.progresso * 100)}%` : `Carregando o mundo ${Math.round(progressoMundo() * 100)}%`;
    }, 300);
    await U.pronto;
    clearInterval(tick);
  }
  if (texto()) texto().textContent = "Abrindo a galeria";
  const av = AVATARES[escolhido];
  // mesmo caminho dos botões do menu do Unity: Jogar abre o seletor; Select A{n} define o avatar e carrega a cena
  await enviarQuandoExistir("B_Play", "ShowNextScreen");
  await dormir(600);
  const carregou = new Promise((r) => {
    const ouvir = (t) => { if (/Unloading \d+ Unused Serialized files/.test(t)) r(true); };
    window.__ouvintesUnity.push(ouvir);
    setTimeout(() => r(false), 90000);
  });
  await enviarQuandoExistir(`Select A${av.id}`, "LoadGameScene");
  await carregou;
  if (texto()) texto().textContent = "Entrando na galeria";
  await entrarNaSala();
  await dormir(300);
  U.mostrar();
  document.body.classList.add("jogando"); // no celular em pé, aparece o aviso para girar (o jogo é deitado)
  som.encerrar(2.4);
  $("abertura").classList.add("saindo");
  setTimeout(() => {
    liberarCena();
    $("abertura").remove();
    document.getElementById("unity-canvas").focus();
  }, 1500);
}

let cenaLiberada = false;
function liberarCena() {
  if (cenaLiberada) return;
  cenaLiberada = true;
  try {
    renderer.render(cena, camera);
    const foto = document.createElement("div");
    foto.className = "foto";
    foto.style.backgroundImage = `url(${tela.toDataURL("image/jpeg", 0.82)})`;
    tela.before(foto);
  } catch (e) {}
  renderer.setAnimationLoop(null);
  cena.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    for (const m of [o.material].flat()) {
      if (!m) continue;
      const soltar = (t) => {
        t.dispose();
        // as placas e o chão são desenhados em <canvas>: zerar o tamanho devolve a memória deles
        if (t.image && t.image.getContext) { t.image.width = 0; t.image.height = 0; }
      };
      for (const v of Object.values(m)) if (v && v.isTexture) soltar(v);
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) soltar(u.value);
      m.dispose();
    }
  });
  renderer.dispose();
  renderer.forceContextLoss();
  tela.remove();
}

// ---------- ponteiro: placas, painel, personagens ----------
const raio = new THREE.Raycaster();
const ponteiro = new THREE.Vector2(-9, -9);
let sobre = null, arrastandoPainel = null, arrastoSel = null;
function atualizarPonteiro(e) {
  const r = tela.getBoundingClientRect();
  ponteiro.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raio.setFromCamera(ponteiro, camera);
}
function itemPainelEm(uv) {
  const x = uv.x * canvasPainel.width, y = (1 - uv.y) * canvasPainel.height;
  return itensPainel.find((it) => x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h);
}
function uvPainel() {
  const h = raio.intersectObject(facePainel)[0];
  return h ? h.uv : null;
}
tela.addEventListener("pointermove", (e) => {
  atualizarPonteiro(e);
  if (arrastandoPainel) {
    const uv = uvPainel();
    if (uv) arrastandoPainel.arrastar(Math.max(0, Math.min(1, (uv.x * canvasPainel.width - arrastandoPainel.x) / arrastandoPainel.w)));
    return;
  }
  if (arrastoSel && estado === "selecao") {
    const dx = e.clientX - arrastoSel.x;
    if (Math.abs(dx) > 60) { escolher(escolhido + (dx < 0 ? 1 : -1)); arrastoSel.x = e.clientX; }
    return;
  }
  let aponta = false;
  if (estado === "menu") {
    const h = raio.intersectObjects(placas, true)[0];
    const antes = sobre;
    sobre = h ? placas.find((p) => p === h.object.parent.parent) : null;
    if (sobre && sobre !== antes && e.pointerType === "mouse") som.efeito.passar();
    aponta = !!sobre;
  } else if (estado === "painel") {
    const uv = uvPainel(); aponta = !!(uv && itemPainelEm(uv));
  } else if (estado === "selecao") {
    aponta = !!raio.intersectObjects(personagens, true)[0];
  } else aponta = estado === "inicio";
  tela.classList.toggle("apontando", aponta);
});
tela.addEventListener("pointerdown", (e) => {
  atualizarPonteiro(e);
  if (estado === "intro") { tIntro = intro.duracao; return; }
  if (estado === "inicio") return comecar();
  if (estado === "painel") {
    const uv = uvPainel(); const it = uv && itemPainelEm(uv);
    if (it?.arrastar) { arrastandoPainel = it; it.arrastar(Math.max(0, Math.min(1, (uv.x * canvasPainel.width - it.x) / it.w))); tela.setPointerCapture(e.pointerId); }
    else if (it?.clicar) { som.efeito.apertar(); it.clicar(); }
    return;
  }
  if (estado === "selecao") {
    const h = raio.intersectObjects(personagens, true)[0];
    if (h) { let o = h.object; while (o && !personagens.includes(o)) o = o.parent; if (o) { if (o.userData.i === escolhido) return confirmarPersonagem(); return escolher(o.userData.i); } }
    arrastoSel = { x: e.clientX }; tela.setPointerCapture(e.pointerId);
    return;
  }
  if (estado === "menu") {
    const h = raio.intersectObjects(placas, true)[0];
    const placa = h && placas.find((p) => p === h.object.parent.parent);
    if (placa) { placa.userData.aperto = 1; setTimeout(() => acionar(placa.userData.chave), 160); }
  }
});
addEventListener("pointerup", () => { arrastandoPainel = null; arrastoSel = null; });
addEventListener("keydown", (e) => {
  if (estado === "intro" && (e.key === "Enter" || e.key === " ")) { tIntro = intro.duracao; return; }
  if (estado === "inicio" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return comecar(); }
  if (estado === "selecao") {
    if (e.key === "ArrowLeft") escolher(escolhido - 1);
    if (e.key === "ArrowRight") escolher(escolhido + 1);
  }
  if (e.key === "Escape") { if (estado === "painel") voltarMenu(); else if (estado === "menu") entrarSelecao(); }
});

// ---------- progresso do mundo (download das partes + inicialização do Unity) ----------
function progressoMundo() {
  if (window.__metaversoCelular) return Math.min(1, window.__mundoBaixado || 0);
  return Math.min(1, (window.__mundoBaixado || 0) * 0.9 + (U.instancia ? 0.1 : 0));
}
function atualizarMundo() {
  const p = progressoMundo(), pronto = window.__metaversoCelular ? p >= 0.999 : !!U.instancia;
  $("mundo-barra").style.width = Math.round(p * 100) + "%";
  $("mundo-texto").textContent = pronto ? "Mundo pronto" : `Carregando o mundo ${Math.round(p * 100)}%`;
  $("mundo").classList.toggle("pronto", pronto);
}

// celular: o mundo começa a baixar agora que a abertura já carregou o que precisava
if (window.__metaversoPreBaixar) setTimeout(window.__metaversoPreBaixar, 800);

// ---------- som ----------
// o primeiro toque (em qualquer lugar ou no botão de som) libera o áudio; aí entra o ambiente
// do jogo, ou o tema do personagem se a escolha já estiver aberta
som.criarBotao($("abertura"), () => {
  if (estado === "selecao") som.tocar(AVATARES[escolhido].id, 1.6);
  else if (estado !== "entrando") som.tocar("ambiente", estado === "intro" ? 3 : 2);
});

// ---------- laço ----------
function redimensionar() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = fovPara(camera.aspect);
  camera.updateProjectionMatrix();
}
addEventListener("resize", redimensionar);
redimensionar();

const relogio = new THREE.Clock();
const amostra = new THREE.Vector3(), frente = new THREE.Vector3(), cima = new THREE.Vector3();
let ultimoMundo = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, relogio.getDelta()), t = relogio.elapsedTime;

  if (estado === "intro") {
    tIntro += dt;
    const x = Math.min(tIntro, intro.duracao) / (1 / 30);
    const i = Math.min(A.length - 2, Math.floor(x)), f = Math.min(1, x - i);
    amostra.fromArray(A[i].p).lerp(new THREE.Vector3(...A[i + 1].p), f);
    frente.fromArray(A[i].frente).lerp(new THREE.Vector3(...A[i + 1].frente), f).normalize();
    cima.fromArray(A[i].cima).lerp(new THREE.Vector3(...A[i + 1].cima), f).normalize();
    cam.pos.copy(amostra); cam.alvo.copy(amostra).add(frente);
    camera.up.copy(cima);
    if (tIntro >= intro.duracao) { estado = "inicio"; camera.up.set(0, 1, 0); irPara(poseInicio(), 1.6); mostrarLegenda(); }
  } else if (cam.t < 1) {
    cam.t = Math.min(1, cam.t + dt / cam.dur);
    const k = suave(cam.t);
    cam.pos.lerpVectors(cam.dePos, cam.paraPos, k);
    cam.alvo.lerpVectors(cam.deAlvo, cam.paraAlvo, k);
    camera.up.set(0, 1, 0);
  }
  // respiração leve da câmera parada
  const respira = calmo || estado === "intro" ? 0 : 1;
  camera.position.copy(cam.pos).addScaledVector(direita, Math.sin(t * 0.35) * dCam * 0.004 * respira).add(new THREE.Vector3(0, Math.sin(t * 0.5) * dCam * 0.002 * respira, 0));
  camera.lookAt(cam.alvo);
  ceu.position.copy(camera.position);

  // pólen
  if (!calmo) {
    for (let i = 0; i < POLEN; i++) {
      posPolen[i * 3 + 1] += velPolen[i] * dt * dCam * 0.004;
      posPolen[i * 3] += Math.sin(t * 0.6 + i) * dt * dCam * 0.0015;
      if (posPolen[i * 3 + 1] > chaoY + dCam * 0.8) posPolen[i * 3 + 1] = chaoY;
    }
    geoPolen.attributes.position.needsUpdate = true;
  }

  // personagens: o escolhido gira devagar e recebe a luz
  if (estado === "selecao") {
    personagens.forEach((p, i) => {
      const ativo = i === escolhido;
      p.userData.ajuste.rotation.y += ativo && !calmo ? dt * 0.5 : (0 - p.userData.ajuste.rotation.y) * Math.min(1, dt * 3);
      const s = ativo ? 1 : 0.86; p.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, dt * 6));
    });
    const ativo = personagens[escolhido];
    luzSel.intensity += ((dCam * dCam * 0.004) - luzSel.intensity) * Math.min(1, dt * 4);
    luzSel.position.copy(ativo.position).add(new THREE.Vector3(0, ALTURA_AV * 3, 0)).addScaledVector(frenteH, -ALTURA_AV * 1.6);
    luzSel.target.position.copy(ativo.position);
  } else luzSel.intensity *= 0.9;

  // placas: inclinam na direção do ponteiro e sobem quando apontadas
  if (estado === "menu") {
    for (const placa of placas) {
      const d = placa.userData, apont = placa === sobre;
      d.atual += ((apont ? 1 : 0) - d.atual) * Math.min(1, dt * 10);
      d.aperto = Math.max(0, (d.aperto || 0) - dt * 5);
      d.interno.position.z = d.atual * U_PLACA * 0.12 - d.aperto * U_PLACA * 0.06;
      const ix = apont ? -ponteiro.y * 0.12 : 0, iy = apont ? ponteiro.x * 0.16 : 0;
      d.interno.rotation.x += (ix - d.interno.rotation.x) * Math.min(1, dt * 8);
      d.interno.rotation.y += (iy - d.interno.rotation.y) * Math.min(1, dt * 8);
      d.corpo.material.emissiveIntensity = d.atual * 0.18;
      if (!calmo) d.interno.position.y = Math.sin(t * 0.9 + d.col * 1.3 + d.lin) * U_PLACA * 0.012;
    }
  }

  const alvoBrilho = estado === "selecao" ? 0.42 : 1;
  if (Math.abs(alvoBrilho - brilhoLetras) > 0.001) {
    brilhoLetras += (alvoBrilho - brilhoLetras) * Math.min(1, dt * 4);
    for (const { m, base } of matsLetras) m.color.copy(base).multiplyScalar(brilhoLetras);
  }
  if (t - ultimoMundo > 0.25) { atualizarMundo(); ultimoMundo = t; }
  renderer.render(cena, camera);
});
mostrarLegenda();
window.__abertura = { info: { larguraLetras, alturaLetras, L, dCam, eixoTexto: eixoTexto.toArray() }, get estado() { return estado; }, comecar, escolher, confirmarPersonagem, acionar, voltarMenu, camera, cena, som: som.info };
