import * as THREE from "three";
import { adicionarScan } from "./camada-splats.js";

const APARTAMENTO = {
  sog: new URL("./dados/apartment.sog", import.meta.url).href,
  rad: new URL("./dados/apartment-rad/apartment-lod.rad", import.meta.url).href,
};
const ORIGEM = [-1.25, 0.4, 2.4];
const ALVO = [0, 0.3, 0];
const PASSOS = new Map([
  ["esquerda", [-1, 0]], ["frente", [0, -1]], ["tras", [0, 1]], ["direita", [1, 0]],
]);
const TECLAS = new Map([
  ["arrowleft", "esquerda"], ["a", "esquerda"], ["arrowup", "frente"], ["w", "frente"],
  ["arrowdown", "tras"], ["s", "tras"], ["arrowright", "direita"], ["d", "direita"],
]);
const PERFIS = {
  leve: { splats: 120_000, densidade: 1 },
  alto: { splats: 300_000, densidade: 1.5 },
};

export function criarVisor(canvas, { formato, progresso, pronto, falhar }) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) throw new Error("WebGL 2 indisponível");

  const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#171819");
  const camera = new THREE.PerspectiveCamera(65, 1, 0.03, 40);
  camera.rotation.order = "YXZ";
  const alvo = new THREE.Vector3(...ALVO);
  posicionarCamera();

  const detalhe = document.querySelector("#detalhe");
  const referencia = document.querySelector("#referencia");
  detalhe.value = matchMedia("(pointer: coarse)").matches ? "leve" : "alto";
  referencia.checked = false;

  const objeto = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.33, 0.33), new THREE.MeshNormalMaterial());
  objeto.position.set(-0.25, -0.13, 0.9);
  objeto.rotation.y = 0.35;
  objeto.visible = false;
  scene.add(objeto);

  const eventos = new AbortController();
  const opcoes = { signal: eventos.signal };
  const deslocamento = new THREE.Vector3();
  const cima = new THREE.Vector3(0, 1, 0);
  let frame = null;
  let descartado = false;
  let primeiraImagem = true;
  let arraste;

  const paginado = formato === "rad";
  const camada = adicionarScan({
    renderer, scene, url: APARTAMENTO[formato], paginado, lodSplatCount: PERFIS[detalhe.value].splats,
    // O RAD do apartamento tem 14 páginas de até 65.536 splats.
    maxPagedSplats: paginado ? 16 * 65_536 : undefined,
    onDirty: solicitarFrame,
    onProgress: ({ loaded, total }) => {
      if (descartado || !total) return;
      const porcentagem = Math.min(100, Math.round(100 * loaded / total));
      progresso(porcentagem === 100 ? "Preparando o scan…" : `Baixando o scan… ${porcentagem}%`);
    },
  });
  // Ambos os arquivos mantêm os eixos do scan original do PlayCanvas.
  camada.scan.rotation.x = Math.PI;
  const espera = paginado ? setTimeout(() => {
    falhar("O scan progressivo demorou para abrir.");
  }, 30_000) : null;

  function posicionarCamera() {
    camera.position.set(...ORIGEM);
    camera.lookAt(alvo);
  }

  function solicitarFrame() {
    if (descartado || frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      renderer.render(scene, camera);
      if (primeiraImagem && camada.spark.activeSplats > 0) {
        primeiraImagem = false;
        clearTimeout(espera);
        performance.mark("scan:primeiro-frame");
        performance.measure("scan:abertura", "scan:pedido", "scan:primeiro-frame");
        pronto();
      }
    });
  }

  function redimensionar() {
    const { clientWidth: largura, clientHeight: altura } = canvas;
    if (!largura || !altura) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, PERFIS[detalhe.value].densidade));
    renderer.setSize(largura, altura, false);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
    solicitarFrame();
  }

  function mover(direcao) {
    const [x, z] = PASSOS.get(direcao);
    deslocamento.set(x, 0, z).applyAxisAngle(cima, camera.rotation.y).multiplyScalar(0.25);
    camera.position.add(deslocamento);
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -3, 3);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -3, 3);
    solicitarFrame();
  }

  function olhar(horizontal, vertical) {
    camera.rotation.y -= horizontal;
    camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - vertical, -1.45, 1.45);
    solicitarFrame();
  }

  canvas.addEventListener("pointerdown", (evento) => {
    if (arraste || evento.button !== 0) return;
    canvas.setPointerCapture(evento.pointerId);
    arraste = { id: evento.pointerId, x: evento.clientX, y: evento.clientY };
  }, opcoes);
  canvas.addEventListener("pointermove", (evento) => {
    if (arraste?.id !== evento.pointerId) return;
    olhar((evento.clientX - arraste.x) * 0.005, (evento.clientY - arraste.y) * 0.005);
    arraste.x = evento.clientX;
    arraste.y = evento.clientY;
  }, opcoes);
  canvas.addEventListener("lostpointercapture", (evento) => {
    if (arraste?.id === evento.pointerId) arraste = undefined;
  }, opcoes);
  canvas.addEventListener("keydown", (evento) => {
    if (evento.ctrlKey || evento.altKey || evento.metaKey) return;
    const passo = TECLAS.get(evento.key.toLowerCase());
    if (!passo) return;
    evento.preventDefault();
    if (evento.shiftKey) {
      const [x, z] = PASSOS.get(passo);
      olhar(x * 0.1, z * 0.1);
      return;
    }
    mover(passo);
  }, opcoes);
  canvas.addEventListener("webglcontextlost", (evento) => {
    evento.preventDefault();
    falhar("A conexão com a GPU foi interrompida. Tente abrir o scan novamente.");
  }, opcoes);

  for (const botao of document.querySelectorAll("[data-passo]")) {
    botao.addEventListener("click", () => mover(botao.dataset.passo), opcoes);
  }
  document.querySelector("#reiniciar").addEventListener("click", () => {
    posicionarCamera();
    solicitarFrame();
  }, opcoes);
  detalhe.addEventListener("change", () => {
    camada.spark.lodSplatCount = PERFIS[detalhe.value].splats;
    redimensionar();
  }, opcoes);
  referencia.addEventListener("change", () => {
    objeto.visible = referencia.checked;
    solicitarFrame();
  }, opcoes);

  const tamanho = new ResizeObserver(redimensionar);
  tamanho.observe(canvas);
  redimensionar();

  const arquivoPronto = paginado ? camada.scan.paged.getRadMeta() : camada.scan.initialized;
  void arquivoPronto.then(solicitarFrame, (erro) => {
    if (descartado) return;
    console.error(erro);
    falhar("O arquivo do scan não carregou. Tente novamente.");
  });

  function descartar() {
    if (descartado) return;
    descartado = true;
    eventos.abort();
    tamanho.disconnect();
    if (frame !== null) cancelAnimationFrame(frame);
    clearTimeout(espera);
    camada.descartar();
    objeto.geometry.dispose();
    objeto.material.dispose();
    renderer.dispose();
  }

  return { descartar };
}
