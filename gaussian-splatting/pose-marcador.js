const LIMITE_REPROJECAO_PX = 3;

const produto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const escalar = (a, escala) => a.map((valor) => valor * escala);
const somar = (a, b) => a.map((valor, i) => valor + b[i]);
const norma = (a) => Math.hypot(...a);
const normalizar = (a) => escalar(a, 1 / norma(a));
const cruzar = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];

export function vetorNaSala([x, y, z], azimuteGraus) {
  const azimute = azimuteGraus * Math.PI / 180;
  const c = Math.cos(azimute);
  const s = Math.sin(azimute);
  // No marcador, Y aponta para baixo e Z entra na parede.
  return [c * x - s * z, -y, -s * x - c * z];
}

function resolverSistema(matriz) {
  const tamanho = matriz.length;
  for (let coluna = 0; coluna < tamanho; coluna += 1) {
    let pivo = coluna;
    for (let linha = coluna + 1; linha < tamanho; linha += 1) {
      if (Math.abs(matriz[linha][coluna]) > Math.abs(matriz[pivo][coluna])) pivo = linha;
    }
    if (Math.abs(matriz[pivo][coluna]) < 1e-10) return null;
    [matriz[coluna], matriz[pivo]] = [matriz[pivo], matriz[coluna]];
    const termo = matriz[coluna][coluna];
    for (let indice = coluna; indice <= tamanho; indice += 1) matriz[coluna][indice] /= termo;
    for (let linha = 0; linha < tamanho; linha += 1) {
      if (linha === coluna) continue;
      const fator = matriz[linha][coluna];
      for (let indice = coluna; indice <= tamanho; indice += 1) matriz[linha][indice] -= fator * matriz[coluna][indice];
    }
  }
  return matriz.map((linha) => linha[tamanho]);
}

function quadrilateroValido(cantos) {
  return cantos.every(({ x, y }, i) => {
    const b = cantos[(i + 1) % 4];
    const c = cantos[(i + 2) % 4];
    const dx = b.x - x;
    const dy = b.y - y;
    return Math.hypot(dx, dy) >= 12 && dx * (c.y - b.y) - dy * (c.x - b.x) > 0;
  });
}

export function estimarPoseMarcador(leitura, marcador, { fx, fy, cx, cy }) {
  if (leitura?.data !== marcador.codigo || !(fx > 0 && fy > 0 && marcador.lado > 0)) return null;
  const { topLeftCorner, topRightCorner, bottomRightCorner, bottomLeftCorner } = leitura.location ?? {};
  const cantos = [topLeftCorner, topRightCorner, bottomRightCorner, bottomLeftCorner];
  if (!cantos.every((ponto) => Number.isFinite(ponto?.x) && Number.isFinite(ponto?.y)) || !quadrilateroValido(cantos)) return null;

  const m = marcador.lado / 2;
  const plano = [[-m, -m], [m, -m], [m, m], [-m, m]];
  // Homografia da placa em metros para o plano normalizado da câmera.
  const equacoes = plano.flatMap(([x, y], i) => {
    const u = (cantos[i].x - cx) / fx;
    const v = (cantos[i].y - cy) / fy;
    return [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]];
  });
  const h = resolverSistema(equacoes);
  if (!h?.every(Number.isFinite)) return null;
  const [a, b, c, d, e, f, g, j] = h;
  const colunaX = [a, d, g];
  const colunaY = [b, e, j];
  const escala = 2 / (norma(colunaX) + norma(colunaY));
  if (!Number.isFinite(escala) || escala <= 0) return null;
  const rx = normalizar(colunaX);
  const ry = normalizar(somar(colunaY, escalar(rx, -produto(rx, colunaY))));
  const rz = cruzar(rx, ry);
  const translacao = escalar([c, f, 1], escala);
  const emMarcador = [rx, ry, rz].map((coluna) => -produto(coluna, translacao));
  if (emMarcador[2] >= 0 || !emMarcador.every(Number.isFinite)) return null;

  let desvioQuadratico = 0;
  for (const [i, [x, y]] of plano.entries()) {
    const [px, py, profundidade] = somar(translacao, somar(escalar(rx, x), escalar(ry, y)));
    if (!(profundidade > 0)) return null;
    desvioQuadratico += (fx * px / profundidade + cx - cantos[i].x) ** 2 +
      (fy * py / profundidade + cy - cantos[i].y) ** 2;
  }
  const erroPx = Math.sqrt(desvioQuadratico / 4);
  if (!Number.isFinite(erroPx) || erroPx > LIMITE_REPROJECAO_PX) return null;

  // R e t transformam a placa para câmera. A câmera na placa é -Rᵀt.
  const posicao = somar(marcador.centro, vetorNaSala(emMarcador, marcador.azimuteGraus));
  const [direita, baixo, frente] = [0, 1, 2].map((i) => vetorNaSala([rx[i], ry[i], rz[i]], marcador.azimuteGraus));
  return { posicao, orientacao: { direita, baixo, frente }, erroPx };
}
