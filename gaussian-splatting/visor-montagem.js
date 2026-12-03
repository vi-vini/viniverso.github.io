import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { geometriaDaCaixa } from "./caixa-galeria.js";
import { criarOrientacaoSala } from "./orientacao-sala.js";
import { catalogoMontagem } from "./projeto-galeria.js";

function liberarModelo(grupo) {
  const recursos = new Set();
  grupo.traverse((objeto) => {
    if (!objeto.isMesh) return;
    recursos.add(objeto.geometry);
    for (const material of Array.isArray(objeto.material) ? objeto.material : [objeto.material]) {
      recursos.add(material);
      for (const valor of Object.values(material)) if (valor?.isTexture) recursos.add(valor);
    }
  });
  for (const recurso of recursos) recurso.dispose();
}

async function parsearGlb(loader, arquivo) {
  const dados = await arquivo.arrayBuffer();
  const cabecalho = new DataView(dados);
  if (dados.byteLength < 20 || cabecalho.getUint32(0, true) !== 0x46546c67) {
    throw new Error("Selecione um GLB com a malha e as texturas embutidas.");
  }
  const tamanhoJson = cabecalho.getUint32(12, true);
  const configuracao = JSON.parse(new TextDecoder().decode(new Uint8Array(dados, 20, tamanhoJson)));
  const recursos = [...(configuracao.images ?? []), ...(configuracao.buffers ?? [])];
  if (recursos.some(({ uri }) => uri && !uri.startsWith("data:"))) {
    throw new Error("Exporte um GLB com todos os recursos embutidos.");
  }
  return loader.parseAsync(dados, "");
}

export function criarVisorMontagem(canvas, { informarMovimento, mostrarEstadoObras }) {
  const contexto = canvas.getContext("webgl2", { antialias: true });
  if (!contexto) throw new Error("A vista 3D precisa de WebGL 2.");
  const renderer = new THREE.WebGLRenderer({ canvas, context: contexto });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const cena = new THREE.Scene();
  cena.background = new THREE.Color("#eae4d9");
  cena.add(new THREE.HemisphereLight("#fffdf7", "#746657", 2.1));
  const luz = new THREE.DirectionalLight("#fff3da", 2.3);
  luz.position.set(3, 7, 5);
  cena.add(luz);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.03, 200);
  camera.rotation.order = "YXZ";
  const materialSala = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const caixa = new THREE.Mesh(new THREE.BufferGeometry(), materialSala);
  cena.add(caixa);
  const loader = new GLTFLoader();
  const instancias = new Map();
  const limites = new THREE.Box3();
  let projeto;
  let ultimaSala;
  let vistaAtual = "montagem";
  let calibracao;
  let arraste;
  let frame;
  let fechado = false;

  function desenhar() {
    if (frame !== undefined || fechado) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      renderer.render(cena, camera);
    });
  }

  const movimento = criarOrientacaoSala({
    aoCalibrar() { calibracao = [camera.rotation.y, camera.rotation.x]; },
    aoGirar(giro, altura) {
      camera.rotation.y = calibracao[0] + giro;
      camera.rotation.x = THREE.MathUtils.clamp(calibracao[1] + altura, -1.5, 1.5);
      desenhar();
    },
    informar: informarMovimento,
  });

  function posicionarCamera() {
    if (!projeto) return;
    const { largura, profundidade, altura } = projeto.sala;
    const diagonal = Math.hypot(largura, profundidade, altura);
    camera.near = Math.min(0.03, diagonal * 0.01);
    camera.far = Math.max(20, diagonal * 10);
    camera.updateProjectionMatrix();
    const centro = [largura / 2, Math.min(altura * 0.45, 1.35), profundidade / 2];
    if (vistaAtual === "montagem") {
      const afastamento = diagonal / (1.45 * Math.min(camera.aspect, 1));
      camera.position.set(centro[0] + afastamento * 0.55, altura + afastamento * 0.73, centro[2] + afastamento * 0.55);
      camera.lookAt(centro[0], altura * 0.22, centro[2]);
    } else {
      const ponto = projeto.pontos[vistaAtual];
      const olho = Math.min(1.6, altura * 0.75);
      camera.position.set(
        THREE.MathUtils.clamp(ponto.x, largura * 0.001, largura * 0.999), olho,
        THREE.MathUtils.clamp(ponto.z, profundidade * 0.001, profundidade * 0.999),
      );
      const obra = projeto.obras[0];
      const longeDaObra = obra && Math.hypot(obra.x - ponto.x, obra.z - ponto.z) > 0.05;
      const alvo = longeDaObra ? [obra.x, Math.min(obra.altura / 2, altura * 0.8), obra.z] : centro;
      if (Math.hypot(alvo[0] - camera.position.x, alvo[2] - camera.position.z) < 1e-6) alvo[2] -= profundidade * 0.2;
      camera.lookAt(...alvo);
    }
    desenhar();
  }

  function ver(vista) {
    vistaAtual = vista;
    movimento.parar();
    posicionarCamera();
  }

  function redimensionar() {
    const { clientWidth: largura, clientHeight: altura } = canvas;
    if (!largura || !altura) return;
    const aspecto = largura / altura;
    const mudou = camera.aspect !== aspecto;
    camera.aspect = aspecto;
    camera.updateProjectionMatrix();
    renderer.setSize(largura, altura, false);
    if (mudou && vistaAtual === "montagem") posicionarCamera();
    else desenhar();
  }
  const tamanho = new ResizeObserver(redimensionar);
  tamanho.observe(canvas);

  function olhar(x, y) {
    movimento.parar();
    camera.rotation.y -= x;
    camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - y, -1.5, 1.5);
    desenhar();
  }
  const eventos = new AbortController();
  const opcoes = { signal: eventos.signal };
  canvas.addEventListener("pointerdown", (evento) => {
    if (arraste || evento.button !== 0) return;
    canvas.setPointerCapture(evento.pointerId);
    arraste = { id: evento.pointerId, x: evento.clientX, y: evento.clientY };
  }, opcoes);
  canvas.addEventListener("pointermove", (evento) => {
    if (evento.pointerId !== arraste?.id) return;
    olhar((evento.clientX - arraste.x) * 0.005, (evento.clientY - arraste.y) * 0.005);
    arraste.x = evento.clientX;
    arraste.y = evento.clientY;
  }, opcoes);
  canvas.addEventListener("lostpointercapture", () => { arraste = undefined; }, opcoes);
  const setas = new Map([
    ["ArrowLeft", [-0.12, 0]], ["ArrowRight", [0.12, 0]], ["ArrowUp", [0, -0.12]], ["ArrowDown", [0, 0.12]],
  ]);
  canvas.addEventListener("keydown", (evento) => {
    const delta = setas.get(evento.key);
    if (!delta || evento.ctrlKey || evento.altKey || evento.metaKey) return;
    evento.preventDefault();
    olhar(...delta);
  }, opcoes);

  function estadoObras() {
    const mensagens = [];
    const { largura, profundidade, altura } = projeto.sala;
    for (const { obra, grupo, erro } of instancias.values()) {
      if (erro) mensagens.push(`${obra.nome} · ${erro}`);
      else if (!grupo) mensagens.push(`${obra.nome} · carregando…`);
      else {
        limites.setFromObject(grupo);
        if (limites.min.x < -0.001 || limites.min.z < -0.001 || limites.max.x > largura + 0.001 ||
          limites.max.z > profundidade + 0.001 || limites.max.y > altura + 0.001) {
          mensagens.push(`${obra.nome} · parte da escultura fica fora da sala.`);
        }
      }
    }
    mostrarEstadoObras(mensagens);
  }

  function encaixar(instancia) {
    const { grupo, dimensao, obra } = instancia;
    if (!grupo) return;
    grupo.position.set(obra.x, 0, obra.z);
    grupo.rotation.y = THREE.MathUtils.degToRad(obra.azimute);
    grupo.scale.setScalar(obra.altura / dimensao);
  }

  async function carregar(instancia) {
    const { obra, arquivo } = instancia;
    let gltf;
    try {
      const { MeshoptDecoder } = await import("three/addons/libs/meshopt_decoder.module.js");
      loader.setMeshoptDecoder(MeshoptDecoder);
      const url = catalogoMontagem[obra.modelo.id]?.url;
      if (obra.modelo.tipo === "catalogo") {
        if (!url) throw new Error("A obra não está no catálogo.");
        gltf = await loader.loadAsync(url);
      } else {
        if (!arquivo) throw new Error(`Selecione novamente ${obra.modelo.nome}.`);
        gltf = await parsearGlb(loader, arquivo);
      }
      if (instancias.get(obra.id) !== instancia || fechado) {
        liberarModelo(gltf.scene);
        return;
      }
      const volume = new THREE.Box3().setFromObject(gltf.scene);
      const dimensao = volume.max.y - volume.min.y;
      if (!Number.isFinite(dimensao) || dimensao <= 0) throw new Error("O modelo precisa ter altura mensurável.");
      const centro = volume.getCenter(new THREE.Vector3());
      gltf.scene.position.sub(new THREE.Vector3(centro.x, volume.min.y, centro.z));
      instancia.grupo = new THREE.Group().add(gltf.scene);
      instancia.dimensao = dimensao;
      cena.add(instancia.grupo);
      encaixar(instancia);
    } catch (erro) {
      if (gltf) liberarModelo(gltf.scene);
      instancia.erro = erro.message;
    }
    if (instancias.get(obra.id) === instancia && !fechado) {
      estadoObras();
      desenhar();
    }
  }

  function removerInstancia(id, instancia) {
    instancias.delete(id);
    if (!instancia.grupo) return;
    instancia.grupo.removeFromParent();
    liberarModelo(instancia.grupo);
  }

  function atualizar(proximo, arquivos) {
    movimento.parar();
    projeto = proximo;
    const dimensoes = [projeto.sala.largura, projeto.sala.profundidade, projeto.sala.altura].join(",");
    if (dimensoes !== ultimaSala) {
      const { posicoes, normais, cores, indices } = geometriaDaCaixa(projeto.sala);
      const geometria = new THREE.BufferGeometry();
      geometria.setAttribute("position", new THREE.BufferAttribute(posicoes, 3));
      geometria.setAttribute("normal", new THREE.BufferAttribute(normais, 3));
      geometria.setAttribute("color", new THREE.BufferAttribute(cores, 3));
      geometria.setIndex(new THREE.BufferAttribute(indices, 1));
      caixa.geometry.dispose();
      caixa.geometry = geometria;
      ultimaSala = dimensoes;
    }
    const obras = new Map(projeto.obras.map((obra) => [obra.id, obra]));
    for (const [id, instancia] of instancias) {
      const obra = obras.get(id);
      if (!obra || instancia.chave !== `${obra.modelo.tipo}:${obra.modelo.id}` ||
        instancia.arquivo !== arquivos.get(obra.modelo.id)) removerInstancia(id, instancia);
    }
    for (const obra of obras.values()) {
      const instancia = instancias.get(obra.id);
      if (instancia) {
        instancia.obra = obra;
        encaixar(instancia);
      } else {
        const nova = { obra, chave: `${obra.modelo.tipo}:${obra.modelo.id}`, arquivo: arquivos.get(obra.modelo.id) };
        instancias.set(obra.id, nova);
        void carregar(nova);
      }
    }
    estadoObras();
    posicionarCamera();
  }

  return {
    atualizar, ver, alternarMovimento: movimento.alternar, pararMovimento: movimento.parar,
    descartar() {
      fechado = true;
      movimento.parar();
      tamanho.disconnect();
      eventos.abort();
      if (frame !== undefined) cancelAnimationFrame(frame);
      for (const [id, instancia] of instancias) removerInstancia(id, instancia);
      caixa.geometry.dispose();
      materialSala.dispose();
      renderer.dispose();
    },
  };
}
