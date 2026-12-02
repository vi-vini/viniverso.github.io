import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { vetorNaSala } from "./pose-marcador.js";

export const CAMERA_SINTETICA = { largura: 1280, altura: 800, fx: 1100, fy: 1100, cx: 640, cy: 400 };

export function criarCodigo(texto) {
  const codigo = globalThis.qrcode(0, "M");
  codigo.addData(texto);
  codigo.make();
  return codigo;
}

export function desenharQuadro(canvas, marcador, posicao, codigo) {
  const { largura, altura, fy } = CAMERA_SINTETICA;
  canvas.width = largura;
  canvas.height = altura;
  const contexto = canvas.getContext("2d", { willReadFrequently: true });
  contexto.fillStyle = "#c8cac6";
  contexto.fillRect(0, 0, largura, altura);
  if (!codigo) return contexto.getImageData(0, 0, largura, altura);

  // Usa uma câmera Three.js para renderizar a referência, com pose conhecida.
  const fov = MathUtils.radToDeg(2 * Math.atan(altura / (2 * fy)));
  const camera = new PerspectiveCamera(fov, largura / altura, .01, 30);
  camera.position.set(...posicao);
  camera.lookAt(new Vector3(...marcador.centro));
  camera.updateMatrixWorld();
  const n = codigo.getModuleCount();
  const ponto = new Vector3();
  const centro = new Vector3(...marcador.centro);
  function pixel(coluna, linha) {
    const x = (coluna / n - .5) * marcador.lado;
    const y = (linha / n - .5) * marcador.lado;
    ponto.set(...vetorNaSala([x, y, 0], marcador.azimuteGraus)).add(centro).project(camera);
    return [(1 + ponto.x) * largura / 2, (1 - ponto.y) * altura / 2];
  }
  function quadrado(coluna, linha, tamanho) {
    contexto.moveTo(...pixel(coluna, linha));
    contexto.lineTo(...pixel(coluna + tamanho, linha));
    contexto.lineTo(...pixel(coluna + tamanho, linha + tamanho));
    contexto.lineTo(...pixel(coluna, linha + tamanho));
    contexto.closePath();
  }

  contexto.fillStyle = "#fff";
  contexto.beginPath();
  quadrado(-4, -4, n + 8);
  contexto.fill();
  contexto.fillStyle = "#000";
  contexto.beginPath();
  for (let linha = 0; linha < n; linha += 1) {
    for (let coluna = 0; coluna < n; coluna += 1) {
      if (codigo.isDark(linha, coluna)) quadrado(coluna, linha, 1);
    }
  }
  contexto.fill();
  return contexto.getImageData(0, 0, largura, altura);
}
