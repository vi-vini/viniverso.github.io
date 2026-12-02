import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { criarOrientacaoSala } from "./orientacao-sala.js";

const URL_SALA = new URL("./dados/sala-piloto.glb", import.meta.url);

export async function criarVisorSala(canvas, { largura, profundidade }, informarMovimento) {
  const contexto = canvas.getContext("webgl2", { antialias: true });
  if (!contexto) throw new Error("WebGL 2 indisponível");
  const { scene: sala } = await new GLTFLoader().loadAsync(URL_SALA.href);
  const renderer = new THREE.WebGLRenderer({ canvas, context: contexto });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#eee9e1");
  const luz = new THREE.DirectionalLight("#fff4df", 1.9);
  luz.position.set(2, 8, 6);
  scene.add(sala, luz, new THREE.HemisphereLight("#fffdf7", "#81766d", 1.85));

  const camera = new THREE.OrthographicCamera(-6, 6, 6, -6, 0.05, 100);
  const controles = new OrbitControls(camera, canvas);
  const plano = new THREE.Spherical();
  const baseMovimento = new THREE.Spherical();
  const deslocamento = new THREE.Vector3();
  controles.target.set(largura / 2, 0.6, profundidade / 2);
  camera.position.copy(controles.target).add(new THREE.Vector3(9, 10, 12));
  controles.enablePan = false;
  controles.minPolarAngle = 0.15;
  controles.maxPolarAngle = 1.21;
  controles.minZoom = 0.65;
  controles.maxZoom = 2.5;
  controles.update();
  controles.saveState();

  const marcador = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.49, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: "#087a67", side: THREE.DoubleSide }),
  );
  marcador.visible = false;
  scene.add(marcador);
  const oeste = sala.getObjectByName("parede-oeste");
  const leste = sala.getObjectByName("parede-leste");
  const fundo = sala.getObjectByName("parede-fundo");
  const frente = ["parede-entrada-oeste", "parede-entrada-leste", "verga-entrada"]
    .map((nome) => sala.getObjectByName(nome));

  function renderizar() {
    oeste.visible = camera.position.x >= 0;
    leste.visible = camera.position.x <= largura;
    fundo.visible = camera.position.z >= 0;
    for (const parede of frente) parede.visible = camera.position.z <= profundidade;
    renderer.render(scene, camera);
  }

  function redimensionar() {
    const { clientWidth: larguraCanvas, clientHeight: alturaCanvas } = canvas;
    if (!larguraCanvas || !alturaCanvas) return;
    const proporcao = larguraCanvas / alturaCanvas;
    const meiaAltura = 6.5 / Math.min(1, proporcao);
    camera.left = -meiaAltura * proporcao;
    camera.right = meiaAltura * proporcao;
    camera.top = meiaAltura;
    camera.bottom = -meiaAltura;
    camera.updateProjectionMatrix();
    renderer.setSize(larguraCanvas, alturaCanvas, false);
    renderizar();
  }

  const angulos = new Map([
    ["ArrowLeft", [-0.12, 0]], ["ArrowRight", [0.12, 0]],
    ["ArrowUp", [0, -0.12]], ["ArrowDown", [0, 0.12]],
  ]);

  function orbitar(giro, inclinacao) {
    plano.theta += giro;
    plano.phi = THREE.MathUtils.clamp(plano.phi + inclinacao, controles.minPolarAngle, controles.maxPolarAngle);
    camera.position.setFromSpherical(plano).add(controles.target);
    controles.update();
  }

  const movimento = criarOrientacaoSala({
    aoCalibrar() {
      baseMovimento.setFromVector3(deslocamento.subVectors(camera.position, controles.target));
      controles.enabled = false;
    },
    aoGirar(giro, inclinacao) {
      plano.copy(baseMovimento);
      orbitar(giro, inclinacao);
    },
    aoParar() { controles.enabled = true; },
    informar: informarMovimento,
  });

  function girar(evento) {
    if (!controles.enabled || evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    const passo = angulos.get(evento.key);
    if (!passo) return;
    evento.preventDefault();
    plano.setFromVector3(deslocamento.subVectors(camera.position, controles.target));
    orbitar(...passo);
  }

  const tamanho = new ResizeObserver(redimensionar);
  tamanho.observe(canvas);
  controles.addEventListener("change", renderizar);
  canvas.addEventListener("keydown", girar);
  redimensionar();

  return {
    selecionar(id) {
      const estacao = sala.getObjectByName(`estacao-${id}`);
      if (!estacao) return;
      estacao.getWorldPosition(marcador.position);
      marcador.position.y += 0.91;
      marcador.visible = true;
      renderizar();
    },
    alternarMovimento: movimento.alternar,
    pararMovimento: movimento.parar,
    restaurar() {
      movimento.parar();
      controles.reset();
    },
    descartar() {
      movimento.parar();
      tamanho.disconnect();
      canvas.removeEventListener("keydown", girar);
      controles.dispose();
      cenaDescarte();
      renderer.dispose();
    },
  };

  function cenaDescarte() {
    const geometrias = new Set();
    const materiais = new Set();
    scene.traverse((objeto) => {
      if (!objeto.isMesh) return;
      geometrias.add(objeto.geometry);
      materiais.add(objeto.material);
    });
    for (const geometria of geometrias) geometria.dispose();
    for (const material of materiais) material.dispose();
  }
}
