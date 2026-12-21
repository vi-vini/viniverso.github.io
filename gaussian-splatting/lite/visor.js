import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GaussianSplatRenderer, RadStreamScheduler, SplatMesh } from "gaussian-splat-lite";

class ErroGrafico extends Error {}

export async function criarVisor(opcoes) {
  try {
    return await abrirComMotor(opcoes);
  } catch (erro) {
    if (opcoes.webgl || opcoes.signal.aborted || !(erro instanceof ErroGrafico)) throw erro;
    opcoes.progresso("WebGPU indisponível. Abrindo em WebGL 2…");
    return abrirComMotor({ ...opcoes, webgl: true });
  }
}

async function abrirComMotor({ viewport, modelo, webgl, signal, progresso, falhar }) {
  signal.throwIfAborted();
  const { scan, formato } = modelo;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(scan.campoDeVisao, 1, 0.03, 100);
  const telaPequena = matchMedia("(pointer: coarse)").matches;
  const opcoes = { alpha: false, antialias: false, powerPreference: "high-performance" };

  let renderer;
  let splats;
  let mesh;
  let streaming;
  let controles;
  let tamanho;
  let espera;
  let pronto = false;
  let precisaDesenhar = true;

  const eventos = new AbortController();
  const quadro = Promise.withResolvers();
  const interrupcao = Promise.withResolvers();

  function solicitarFrame() {
    precisaDesenhar = true;
  }

  function falhaGrafica(erro) {
    if (eventos.signal.aborted) return;
    console.error(erro);
    const mensagem = "A renderização foi interrompida. Tente novamente ou selecione WebGL 2.";
    if (pronto) falhar(mensagem);
    else interrupcao.reject(new ErroGrafico(mensagem));
  }

  function resetarCamera() {
    camera.position.set(...scan.origem);
    controles.target.set(...scan.alvo);
    controles.update();
    solicitarFrame();
  }

  function redimensionar() {
    const { clientWidth: largura, clientHeight: altura } = viewport;
    if (!largura || !altura) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, telaPequena ? 1 : 1.5));
    renderer.setSize(largura, altura, false);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
    streaming?.setResolution(camera, largura, altura);
    solicitarFrame();
  }

  async function descartar() {
    eventos.abort();
    clearTimeout(espera);
    tamanho?.disconnect();
    controles?.dispose();
    if (renderer?.domElement.parentNode === viewport) {
      await renderer.setAnimationLoop(null);
      renderer.domElement.remove();
    }
    streaming?.dispose();
    mesh?.dispose();
    splats?.removeFromParent();
    try {
      await splats?.dispose();
    } finally {
      renderer?.dispose();
      renderer?.forceContextLoss?.();
    }
  }

  try {
    try {
      const adaptador = webgl ? null : await navigator.gpu?.requestAdapter({
        powerPreference: opcoes.powerPreference,
        featureLevel: "compatibility",
      }).catch(() => null);
      if (adaptador && !adaptador.info?.isFallbackAdapter) {
        renderer = new WebGPURenderer({
          ...opcoes,
          requiredLimits: {
            maxStorageBufferBindingSize: adaptador.limits.maxStorageBufferBindingSize,
            maxBufferSize: adaptador.limits.maxBufferSize,
          },
        });
        await renderer.init();
      } else {
        renderer = new THREE.WebGLRenderer(opcoes);
      }
    } catch (erro) {
      console.error(erro);
      throw new ErroGrafico("O motor gráfico não abriu. Confira se WebGPU ou WebGL 2 está disponível.");
    }
    signal.throwIfAborted();

    const backend = renderer.coordinateSystem === THREE.WebGPUCoordinateSystem ? "WebGPU" : "WebGL 2";
    THREE.ColorManagement.workingColorSpace = renderer.isWebGPURenderer
      ? THREE.SRGBColorSpace
      : THREE.LinearSRGBColorSpace;
    scene.background = new THREE.Color("#171819");

    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", `${scan.titulo} em 3D`);
    canvas.setAttribute("aria-describedby", "instrucoes");
    canvas.addEventListener("webglcontextlost", (evento) => {
      evento.preventDefault();
      falhaGrafica(new Error("Contexto WebGL 2 perdido"));
    }, { signal: eventos.signal });
    splats = new GaussianSplatRenderer({ renderer, onDirty: solicitarFrame });
    scene.add(splats);
    if (backend === "WebGPU") {
      try {
        await splats.update({ scene, camera });
      } catch (erro) {
        console.error(erro);
        throw new ErroGrafico("O WebGPU não conseguiu preparar o renderizador de splats.");
      }
      signal.throwIfAborted();
      renderer.onDeviceLost = (info) => falhaGrafica(new Error(info.message || "Dispositivo WebGPU perdido"));
    }
    viewport.prepend(canvas);
    controles = new OrbitControls(camera, canvas);
    controles.listenToKeyEvents(canvas);
    controles.addEventListener("change", solicitarFrame);
    resetarCamera();

    const url = scan.arquivos[formato];
    let carregamento;
    if (formato === "rad") {
      progresso("Carregando os primeiros blocos do scan…");
      streaming = new RadStreamScheduler({
        splatBudget: telaPequena ? 120_000 : 300_000,
        onChange: solicitarFrame,
      });
      streaming.group.rotation.set(...scan.rotacao);
      scene.add(streaming.group);
      streaming.setCamera(camera);
      const id = streaming.addSource({ url });
      carregamento = Promise.all([streaming.getSource(id).initialized, streaming.firstRenderable]);
    } else {
      progresso("Baixando o scan…");
      mesh = new SplatMesh({
        url,
        blindData: false,
        onProgress({ loaded, total, stage }) {
          if (signal.aborted) return;
          if (stage === "download" && total > 0 && loaded < total) {
            progresso(`Baixando o scan… ${Math.round(100 * loaded / total)}%`);
          } else {
            progresso("Preparando o scan…");
          }
        },
      });
      mesh.rotation.set(...scan.rotacao);
      scene.add(mesh);
      carregamento = mesh.initialized;
    }

    tamanho = new ResizeObserver(redimensionar);
    tamanho.observe(viewport);
    redimensionar();

    let modeloCarregado = false;
    const primeiroQuadro = carregamento.then(() => {
      modeloCarregado = true;
      solicitarFrame();
      return quadro.promise;
    }, (erro) => {
      console.error(erro);
      throw new Error("O arquivo do scan não carregou. Tente novamente.");
    });
    const abortar = () => interrupcao.reject(signal.reason);
    signal.addEventListener("abort", abortar, { once: true, signal: eventos.signal });
    espera = setTimeout(() => {
      interrupcao.reject(new Error("O scan demorou para abrir. Tente novamente."));
    }, 35_000);
    const resultado = Promise.race([primeiroQuadro, interrupcao.promise]);

    renderer.setAnimationLoop(() => {
      try {
        streaming?.update();
        if (!precisaDesenhar) return;
        precisaDesenhar = false;
        renderer.render(scene, camera);
        if (modeloCarregado && !pronto && splats.activeSplats > 0) quadro.resolve();
      } catch (erro) {
        renderer.setAnimationLoop(null);
        falhaGrafica(erro);
      }
    });

    await resultado;
    clearTimeout(espera);
    pronto = true;
    return { backend, resetarCamera, descartar };
  } catch (erro) {
    await descartar().catch(console.error);
    throw erro;
  }
}
