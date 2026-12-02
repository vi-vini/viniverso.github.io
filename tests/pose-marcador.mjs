import assert from "node:assert/strict";
import { test } from "node:test";
import { estimarPoseMarcador } from "../gaussian-splatting/pose-marcador.js";

const marcador = { codigo: "vn-pose-teste", lado: .24, centro: [4, 1.45, 0], azimuteGraus: 0 };
const intrinsecos = { fx: 960, fy: 980, cx: 640, cy: 400 };

function leituraFrontal([xCamera, yCamera, zCamera]) {
  function canto(x, y) {
    return {
      x: intrinsecos.cx + intrinsecos.fx * (x - xCamera) / -zCamera,
      y: intrinsecos.cy + intrinsecos.fy * (y - yCamera) / -zCamera,
    };
  }
  const m = marcador.lado / 2;
  return { data: marcador.codigo, location: {
    topLeftCorner: canto(-m, -m), topRightCorner: canto(m, -m),
    bottomRightCorner: canto(m, m), bottomLeftCorner: canto(-m, m),
  } };
}

function proximo(recebido, esperado) {
  assert.ok(Math.hypot(...recebido.map((valor, i) => valor - esperado[i])) < 1e-8);
}

test("Recupera a posição no referencial X, Y, Z para uma projeção conhecida", () => {
  const resultado = estimarPoseMarcador(leituraFrontal([.36, -.12, -2]), marcador, intrinsecos);
  proximo(resultado.posicao, [4.36, 1.57, 2]);
  proximo(resultado.orientacao.direita, [1, 0, 0]);
  proximo(resultado.orientacao.baixo, [0, -1, 0]);
  proximo(resultado.orientacao.frente, [0, 0, -1]);
  assert.ok(resultado.erroPx < 1e-8);
});

test("Aplica o azimute do marcador no referencial da sala", () => {
  const lateral = { ...marcador, centro: [8, 1.45, 3.6], azimuteGraus: -90 };
  const resultado = estimarPoseMarcador(leituraFrontal([.3, -.17, -1.8]), lateral, intrinsecos);
  proximo(resultado.posicao, [6.2, 1.62, 3.9]);
  proximo(resultado.orientacao.frente, [1, 0, 0]);
});

test("Mantém a posição desconhecida com marcador ausente, QR de obra ou cantos inválidos", () => {
  const valido = leituraFrontal([.36, -.12, -2]);
  assert.equal(estimarPoseMarcador(null, marcador, intrinsecos), null);
  assert.equal(estimarPoseMarcador({ ...valido, data: "https://viniverso.example/#modelo-clara" }, marcador, intrinsecos), null);
  assert.equal(estimarPoseMarcador({ ...valido, location: { ...valido.location,
    bottomRightCorner: valido.location.topRightCorner } }, marcador, intrinsecos), null);
});
