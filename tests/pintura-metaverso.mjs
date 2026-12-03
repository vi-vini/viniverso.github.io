import { criarPintura } from "../metaverso3d/fx/pintura-escultura.js";

const PECAS = ["tronco", "saia", "BOLA-PE"];

function pontosDaMalha(THREE, malha) {
  const indice = malha.geometry.index;
  const posicao = malha.geometry.attributes.position;
  const triangulo = new THREE.Triangle();
  const matrizNormal = new THREE.Matrix3().getNormalMatrix(malha.matrixWorld);
  const pontos = [];
  for (let i = 1; i < 22 && pontos.length < 16; i++) {
    const face = 3 * Math.floor(i * (indice.count / 3) / 23);
    triangulo.a.fromBufferAttribute(posicao, indice.getX(face));
    triangulo.b.fromBufferAttribute(posicao, indice.getX(face + 1));
    triangulo.c.fromBufferAttribute(posicao, indice.getX(face + 2));
    if (triangulo.getArea() === 0) continue;
    const normal = triangulo.getNormal(new THREE.Vector3());
    pontos.push({
      alvo: {
        object: malha,
        point: triangulo.getMidpoint(new THREE.Vector3()).applyMatrix4(malha.matrixWorld),
        face: { normal },
      },
      direcao: normal.clone().applyNormalMatrix(matrizNormal).negate(),
    });
  }
  return pontos;
}

function assinatura(atributo) {
  if (!atributo) return null;
  const bytes = new Uint32Array(atributo.array.buffer, atributo.array.byteOffset, atributo.array.byteLength / 4);
  let hash = 2166136261;
  for (const valor of bytes) hash = Math.imul(hash ^ valor, 16777619);
  return [atributo.count, hash >>> 0];
}

// Rode em uma sessão recém-aberta do laboratório, antes de usar o pincel.
export function medirPintura({ THREE, cena }) {
  const estacao = cena.getObjectByName("Estação Clara Camarão");
  if (!estacao) throw new Error("Abra o laboratório com escultura=pintar e aguarde o modelo.");
  const pintura = criarPintura(1);

  return PECAS.map(nome => {
    const malha = estacao.getObjectByName(nome);
    const pontos = pontosDaMalha(THREE, malha);
    const tempos = [];
    const recortes = [];
    let primeiro;
    for (let rodada = 0; rodada < 3; rodada++) {
      for (const { alvo, direcao } of pontos) {
        pintura.comecarTraco();
        const inicio = performance.now();
        try {
          pintura.pintar(alvo, direcao);
          const duracao = performance.now() - inicio;
          primeiro ??= duracao;
          if (rodada > 0) tempos.push(duracao);
          if (rodada === 2) {
            const g = pintura.quantidade ? malha.children.at(-1).geometry : null;
            recortes.push(g ? ["position", "normal", "uv"].map(a => assinatura(g.attributes[a])) : null);
          }
        } finally {
          pintura.limpar();
        }
      }
    }
    tempos.sort((a, b) => a - b);
    return {
      nome, triangulos: malha.geometry.index.count / 3, amostras: tempos.length,
      primeiro, p95: tempos[Math.ceil(0.95 * tempos.length) - 1], recortes,
    };
  });
}
