import * as THREE from "three/webgpu";
import { float, length, mix, smoothstep, texture, uniform, uv, vec2, vec4 } from "three/tsl";

const estado = document.querySelector("#estado");
const revelar = document.querySelector("#revelar");
const pedirWebGPU = new URLSearchParams(location.search).get("gpu") === "webgpu";

async function usarWebGL() {
  if (!pedirWebGPU || !navigator.gpu) return true;
  try {
    const adaptador = await navigator.gpu.requestAdapter();
    return !adaptador || adaptador.info?.isFallbackAdapter === true;
  } catch {
    return true;
  }
}

function camada(cores) {
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(cores.ceu);
  cena.fog = new THREE.Fog(cores.ceu, 8, 23);
  cena.add(new THREE.HemisphereLight(cores.luz, cores.sombra, 2.0));
  const sol = new THREE.DirectionalLight(cores.luz, 2.5);
  sol.position.set(-3, 6, 5);
  cena.add(sol);
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(65, 65),
    new THREE.MeshStandardMaterial({ color: cores.piso, roughness: 0.94 }),
  );
  piso.rotation.x = -Math.PI / 2;
  cena.add(piso);
  const pedra = new THREE.MeshStandardMaterial({ color: cores.pedra, roughness: 0.69, flatShading: true });
  const forma = new THREE.DodecahedronGeometry(1);
  for (const [x, z, altura, largura, rotacao] of [
    [-3.1, -0.5, 1.8, 0.7, 0.45], [-2.1, -2.2, 2.6, 0.76, -0.34],
    [-0.3, -0.9, 3, 0.94, 0.78], [1.1, -2.9, 1.9, 0.64, -0.65],
    [1.9, 0.15, 2.3, 0.73, -0.12], [3.4, -1.55, 1.6, 0.58, 0.56],
  ]) {
    const rocha = new THREE.Mesh(forma, pedra);
    rocha.position.set(x, altura * 0.46, z);
    rocha.scale.set(largura, altura * 0.65, 0.7);
    rocha.rotation.set(rotacao * 0.24, rotacao, -rotacao * 0.2);
    cena.add(rocha);
  }
  const aro = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.08, 10, 48),
    new THREE.MeshStandardMaterial({ color: cores.aro, emissive: cores.aro, emissiveIntensity: 0.2 }),
  );
  aro.position.set(0.9, 1.4, -0.6);
  aro.rotation.y = -0.34;
  cena.add(aro);
  return cena;
}

async function iniciar(webgl, ponto = new THREE.Vector2(0.55, 0.57)) {
  let canvas = document.querySelector("#tela");
  let renderer = new THREE.WebGPURenderer({ canvas, antialias: true, forceWebGL: webgl });
  try {
    await renderer.init();
  } catch (erro) {
    if (webgl) throw erro;
    const novoCanvas = canvas.cloneNode();
    canvas.replaceWith(novoCanvas);
    canvas = novoCanvas;
    renderer = new THREE.WebGPURenderer({ canvas, antialias: true, forceWebGL: true });
    await renderer.init();
  }

  const base = camada({
    ceu: 0xc9a68c, luz: 0xffe1b0, sombra: 0x57404a, piso: 0xb58164, pedra: 0x715050, aro: 0xeab065,
  });
  const interior = camada({
    ceu: 0x526d73, luz: 0xcef0dd, sombra: 0x172b45, piso: 0x40685a, pedra: 0x27736f, aro: 0xf5c66c,
  });
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(4.6, 4.2, 9);
  camera.lookAt(0, 0.7, -0.65);

  const texturaBase = new THREE.RenderTarget();
  const texturaInterior = new THREE.RenderTarget();
  const centro = uniform(ponto);
  const proporcao = uniform(1);
  const revelarCamada = uniform(0);
  const p = uv();
  const distancia = length(p.sub(centro).mul(vec2(proporcao, 1)));
  const miolo = float(1).sub(smoothstep(0.20, 0.208, distancia));
  const linha = smoothstep(0.193, 0.20, distancia).mul(float(1).sub(smoothstep(0.208, 0.215, distancia)));
  const material = new THREE.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false, toneMapped: false });
  material.colorNode = mix(
    mix(texture(texturaBase.texture, p), texture(texturaInterior.texture, p), miolo.mul(revelarCamada)),
    vec4(0.82, 0.53, 0.21, 1), linha.mul(0.78).mul(revelarCamada),
  );
  const composicao = new THREE.Scene();
  const cameraTela = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mistura = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mistura.position.z = -0.5;
  composicao.add(mistura);

  const eventos = new AbortController();
  const opcoes = { signal: eventos.signal };
  let interrompido = false;
  renderer.onDeviceLost = () => {
    if (interrompido) return;
    interrompido = true;
    eventos.abort();
    if (!renderer.backend.isWebGPUBackend) {
      estado.textContent = "A conexão com a GPU foi perdida. Recarregue a página.";
      return;
    }
    estado.textContent = "Trocando para WebGL2…";
    texturaBase.dispose();
    texturaInterior.dispose();
    canvas.replaceWith(canvas.cloneNode());
    iniciar(true, centro.value.clone()).catch(falha);
  };

  function desenhar() {
    if (interrompido) return;
    revelarCamada.value = revelar.checked ? 1 : 0;
    renderer.setRenderTarget(texturaBase);
    renderer.render(base, camera);
    if (revelar.checked) {
      renderer.setRenderTarget(texturaInterior);
      renderer.render(interior, camera);
    }
    renderer.setRenderTarget(null);
    renderer.render(composicao, cameraTela);
  }

  function tamanho() {
    const largura = innerWidth, altura = innerHeight;
    const densidade = Math.min(devicePixelRatio, 1.5);
    renderer.setPixelRatio(densidade);
    renderer.setSize(largura, altura);
    texturaBase.setSize(Math.floor(largura * densidade), Math.floor(altura * densidade));
    texturaInterior.setSize(Math.floor(largura * densidade), Math.floor(altura * densidade));
    proporcao.value = largura / altura;
    camera.aspect = proporcao.value;
    camera.updateProjectionMatrix();
    desenhar();
  }

  function mover(x, y) {
    centro.value.set(THREE.MathUtils.clamp(x, 0, 1), THREE.MathUtils.clamp(y, 0, 1));
    desenhar();
  }
  function apontar(evento) {
    const ret = canvas.getBoundingClientRect();
    mover((evento.clientX - ret.left) / ret.width, 1 - (evento.clientY - ret.top) / ret.height);
  }
  canvas.addEventListener("pointerdown", evento => {
    if (evento.button !== 0) return;
    canvas.focus();
    canvas.setPointerCapture(evento.pointerId);
    apontar(evento);
  }, opcoes);
  canvas.addEventListener("pointermove", evento => {
    if (canvas.hasPointerCapture(evento.pointerId)) apontar(evento);
  }, opcoes);
  const teclas = { ArrowUp: [0, 0.045], ArrowDown: [0, -0.045], ArrowLeft: [-0.045, 0], ArrowRight: [0.045, 0] };
  canvas.addEventListener("keydown", evento => {
    const direcao = teclas[evento.key];
    if (!direcao) return;
    evento.preventDefault();
    mover(centro.value.x + direcao[0], centro.value.y + direcao[1]);
  }, opcoes);
  revelar.addEventListener("change", desenhar, opcoes);
  addEventListener("resize", tamanho, opcoes);
  tamanho();
  estado.textContent = renderer.backend.isWebGPUBackend ? "WebGPU · TSL" : "WebGL2 · TSL";
}

function falha(erro) {
  estado.textContent = "Não foi possível iniciar a renderização.";
  console.error(erro);
}

usarWebGL().then(webgl => iniciar(webgl)).catch(falha);
