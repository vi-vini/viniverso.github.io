const CORTE = 0.02;
const RAD = Math.PI / 180;

function intervalo(valores) {
  valores.sort();
  const corte = Math.floor(valores.length * CORTE);
  return valores[valores.length - 1 - corte] - valores[corte];
}

// Testa o retângulo horizontal com menor área após aparar os extremos.
function ajustarPlano(x, z) {
  const passo = Math.max(1, Math.ceil(x.length / 3_000));
  const u = new Float64Array(Math.ceil(x.length / passo));
  const v = new Float64Array(u.length);
  let angulo = 0;
  let menorArea = Infinity;
  function testar(graus) {
    const c = Math.cos(graus * RAD);
    const s = Math.sin(graus * RAD);
    for (let i = 0; i < u.length; i += 1) {
      const p = i * passo;
      u[i] = x[p] * c + z[p] * s;
      v[i] = -x[p] * s + z[p] * c;
    }
    const area = intervalo(u) * intervalo(v);
    if (area < menorArea) {
      menorArea = area;
      angulo = graus;
    }
  }
  for (let graus = 0; graus < 90; graus += 2) testar(graus);
  const arredores = angulo;
  for (let graus = arredores - 2; graus <= arredores + 2; graus += 0.25) testar(graus);
  const c = Math.cos(angulo * RAD);
  const s = Math.sin(angulo * RAD);
  const largura = intervalo(x.map((valor, i) => valor * c + z[i] * s));
  const profundidade = intervalo(z.map((valor, i) => valor * c - x[i] * s));
  return { largura, profundidade, anguloGraus: angulo };
}

export function estimarCaixa(pontos, vertical = "y") {
  const eixos = { y: [1, 2], "-y": [1, 2], z: [2, 1] };
  const eixosValidos = Object.hasOwn(eixos, vertical) && eixos[vertical];
  const total = pontos.length / 3;
  if (!eixosValidos || !Number.isInteger(total) || total < 30) {
    throw new Error("Use uma captura 3D com pontos suficientes e indique o eixo vertical.");
  }
  const [alturaEixo, profundidadeEixo] = eixosValidos;
  const x = new Float64Array(total);
  const y = new Float64Array(total);
  const z = new Float64Array(total);
  for (let i = 0; i < total; i += 1) {
    x[i] = pontos[3 * i];
    y[i] = pontos[3 * i + alturaEixo];
    z[i] = pontos[3 * i + profundidadeEixo];
  }
  const plano = ajustarPlano(x, z);
  const altura = intervalo(y);
  const medidas = { largura: plano.largura, profundidade: plano.profundidade, altura };
  if (!Object.values(medidas).every((valor) => Number.isFinite(valor) && valor > 0)) {
    throw new Error("A captura não tem extensão suficiente em três dimensões.");
  }
  return { medidas, anguloGraus: plano.anguloGraus, amostras: total };
}
