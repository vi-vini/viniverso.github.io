import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { adicionarScan } from "./camada-splats.js";

const APARTAMENTO = {
  sog: new URL("./dados/apartment.sog", import.meta.url).href,
  rad: new URL("./dados/apartment-rad/apartment-lod.rad", import.meta.url).href,
};
const ESCULTURA = {
  url: new URL("../modelos/felipe-camarao-pbr-1k.glb.wasm", import.meta.url).href,
  altura: 0.72,
  posicao: [-0.55, -0.34, 1.25],
  giro: -0.5,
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
  referencia.checked = true;

  // Escultura de Felipe Camarão na mesma cena e câmera do scan.
  // Os splats já trazem a luz do lugar; só a malha usa estas luzes.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const objeto = new THREE.Group();
  objeto.position.set(...ESCULTURA.posicao);
  objeto.rotation.y = ESCULTURA.giro;
  const sol = new THREE.DirectionalLight("#fff1dd", 0.9);
  sol.position.set(-1.5, 2.5, 2);
  scene.add(objeto, sol, new THREE.HemisphereLight("#fff8ef", "#5c5046", 0.3));
  const carregador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  void carregador.loadAsync(ESCULTURA.url).then(({ scene: modelo }) => {
    if (descartado) return;
    const caixa = new THREE.Box3().setFromObject(modelo);
    const tamanho = caixa.getSize(new THREE.Vector3());
    const escala = ESCULTURA.altura / tamanho.y;
    modelo.scale.setScalar(escala);
    // Centraliza no plano e apoia a base em y = 0 do grupo.
    const centro = caixa.getCenter(new THREE.Vector3());
    modelo.position.set(-centro.x * escala, -caixa.min.y * escala, -centro.z * escala);
    modelo.traverse((parte) => {
      if (!parte.isMesh) return;
      for (const m of [parte.material].flat()) {
        if (m.isMeshStandardMaterial) { m.envMap = ambiente; m.envMapIntensity = 0.3; }
      }
    });
    objeto.add(modelo);
    canvas.dataset.escultura = "pronta";
    solicitarFrame();
  }, (erro) => {
    console.error("Escultura não carregou", erro);
  });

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
    objeto.traverse((parte) => {
      if (!parte.isMesh) return;
      parte.geometry.dispose();
      for (const m of [parte.material].flat()) {
        for (const valor of Object.values(m)) if (valor?.isTexture) valor.dispose();
        m.dispose();
      }
    });
    ambiente.dispose();
    renderer.dispose();
  }

  return { descartar };
}
