import { formatoMetros as formato, zonaDoPonto } from "./geometria-sala.js";
import { desenharPlanta } from "./planta-sala.js";
import { estimarPoseMarcador } from "./pose-marcador.js";
import { CAMERA_SINTETICA, criarCodigo, desenharQuadro } from "./quadro-pose.js";

const posicaoFrontal = [4.3, 1.72, 1.45];
const imagens = new Map([
  ["frontal", posicaoFrontal],
  ["obliquo", [3.15, 1.42, 1.45]],
  ["ausente", posicaoFrontal],
  ["obra", posicaoFrontal],
]);
const seletor = document.querySelector("#quadro-pose");
const quadro = document.querySelector("#imagem-pose");
const planta = document.querySelector("#planta-pose");
const estado = document.querySelector("#estado-pose");
const zonaCampo = document.querySelector("#zona-pose");
const posicaoCampo = document.querySelector("#posicao-pose");
const erroCampo = document.querySelector("#erro-pose");
const rumoCampo = document.querySelector("#rumo-pose");

function pontoPlanta(classe, raio) {
  const ponto = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  ponto.setAttribute("class", classe);
  ponto.setAttribute("r", raio);
  planta.append(ponto);
  return ponto;
}

function marcarPonto(ponto, posicao) {
  ponto.toggleAttribute("hidden", !posicao);
  if (!posicao) return;
  const [x, , z] = posicao;
  ponto.setAttribute("cx", x);
  ponto.setAttribute("cy", z);
}

async function iniciar() {
  const resposta = await fetch(new URL("./dados/sala-piloto.json", import.meta.url));
  if (!resposta.ok) throw new Error("Sala indisponível");
  const sala = await resposta.json();
  const marcador = sala.marcadorPose;
  const codigo = criarCodigo(marcador.codigo);
  const qrObra = criarCodigo(new URL("../#modelo-clara-camarao", import.meta.url).href);
  desenharPlanta(planta, sala, { mostrarEstacoes: false });
  const referencia = pontoPlanta("pose-referencia", .23);
  const estimada = pontoPlanta("pose-estimada", .14);
  planta.removeAttribute("hidden");

  function atualizar() {
    const tipo = seletor.value;
    const posicaoReal = imagens.get(tipo);
    const qr = tipo === "ausente" ? null : tipo === "obra" ? qrObra : codigo;
    const imagem = desenharQuadro(quadro, marcador, posicaoReal, qr);
    const leitura = globalThis.jsQR(imagem.data, imagem.width, imagem.height, { inversionAttempts: "dontInvert" });
    const resultado = estimarPoseMarcador(leitura, marcador, CAMERA_SINTETICA);
    const zona = resultado && zonaDoPonto(sala.zonas, resultado.posicao[0], resultado.posicao[2]);
    const conhecida = Boolean(zona);
    marcarPonto(referencia, posicaoReal);
    marcarPonto(estimada, conhecida ? resultado.posicao : null);
    quadro.dataset.pose = conhecida ? "estimada" : "desconhecida";
    if (!conhecida) {
      estado.textContent = leitura?.data && leitura.data !== marcador.codigo
        ? "QR de obra detectado. Posição desconhecida."
        : "Posição desconhecida. É preciso uma leitura válida do marcador da sala.";
      for (const campo of [zonaCampo, posicaoCampo, erroCampo, rumoCampo]) campo.textContent = "—";
      planta.setAttribute("aria-label", "Planta da sala com referência sintética e posição desconhecida");
      return;
    }

    const { topLeftCorner, topRightCorner, bottomRightCorner, bottomLeftCorner } = leitura.location;
    const contorno = quadro.getContext("2d");
    contorno.strokeStyle = "#087a67";
    contorno.lineWidth = 4;
    contorno.beginPath();
    contorno.moveTo(topLeftCorner.x, topLeftCorner.y);
    for (const canto of [topRightCorner, bottomRightCorner, bottomLeftCorner]) contorno.lineTo(canto.x, canto.y);
    contorno.closePath();
    contorno.stroke();

    const [x, y, z] = resultado.posicao;
    const [frenteX, , frenteZ] = resultado.orientacao.frente;
    const rumo = Math.atan2(-frenteX, -frenteZ) * 180 / Math.PI;
    const erro = Math.hypot(x - posicaoReal[0], z - posicaoReal[2]);
    estado.textContent = "Marcador da sala detectado.";
    zonaCampo.textContent = zona.titulo;
    posicaoCampo.textContent = `X ${formato.format(x)} · Y ${formato.format(y)} · Z ${formato.format(z)}`;
    erroCampo.textContent = `${formato.format(erro)} m`;
    rumoCampo.textContent = `${formato.format(rumo)}°`;
    planta.setAttribute("aria-label", `Posição estimada na planta. ${zona.titulo}, X ${formato.format(x)} m, Z ${formato.format(z)} m.`);
  }

  const n = codigo.getModuleCount();
  const tamanho = (n + 8) * marcador.lado * 1000 / n;
  const svg = codigo.createSvgTag({ cellSize: 1, margin: 4, scalable: true })
    .replace("<svg ", `<svg width="${tamanho}mm" height="${tamanho}mm" `);
  const link = document.querySelector("#baixar-marcador");
  link.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  link.hidden = false;
  const notas = document.querySelector("#notas-marcador");
  notas.textContent = `Imprima em tamanho real e confira o lado codificado de ${formato.format(marcador.lado * 100)} cm, sem a margem branca. A câmera e a posição do marcador precisam de calibração em campo.`;
  notas.hidden = false;
  seletor.addEventListener("change", atualizar);
  seletor.disabled = false;
  atualizar();
}

iniciar().catch((erro) => {
  console.warn(erro);
  estado.textContent = "O laboratório não carregou. Recarregue a página para tentar novamente.";
});
