import { criarPintura } from "../metaverso3d/fx/pintura-escultura.js";

export function testarPinturaShader({ THREE, cena }) {
  const saia = cena.getObjectByName("Estação Clara Camarão")?.getObjectByName("saia");
  if (!saia) throw new Error("Abra o laboratório com escultura=pintar e aguarde a Clara Camarão.");

  const material = saia.material.clone();
  const malha = new THREE.Mesh(saia.geometry, material);
  malha.matrix.copy(saia.matrixWorld);
  malha.matrixAutoUpdate = false;
  malha.updateMatrixWorld(true);

  const capacidade = 3;
  const pintura = criarPintura(capacidade);
  pintura.preparar([malha]);
  const p = malha.userData.pintura;
  try {
    const { index, attributes } = malha.geometry;
    const triangulo = new THREE.Triangle();
    const pontos = [];
    const duracoes = [];
    for (let i = 1; i <= 16; i++) {
      const face = 3 * Math.floor(i * (index.count / 3) / 22);
      triangulo.a.fromBufferAttribute(attributes.position, index.getX(face));
      triangulo.b.fromBufferAttribute(attributes.position, index.getX(face + 1));
      triangulo.c.fromBufferAttribute(attributes.position, index.getX(face + 2));
      if (triangulo.getArea() === 0) continue;
      const local = triangulo.getMidpoint(new THREE.Vector3());
      const point = local.clone().applyMatrix4(malha.matrixWorld);
      const normal = triangulo.getNormal(new THREE.Vector3());
      pintura.comecarTraco();
      const inicio = performance.now();
      pintura.pintar({ object: malha, point, face: { normal } });
      duracoes.push(performance.now() - inicio);
      pontos.push(local);
    }

    const ultimos = pontos.slice(-capacidade);
    const ponto = new THREE.Vector3();
    for (const [i, esperado] of ultimos.entries()) {
      const linha = (p.uniforms.pinturaInicio.value + i) % capacidade;
      if (ponto.fromArray(p.dados, linha * 8).distanceTo(esperado) > 1e-4) {
        throw new Error("O carimbo saiu da ordem após a fila atingir o limite.");
      }
    }
    if (pintura.quantidade !== capacidade || malha.children.length !== 0) {
      throw new Error("A pintura ultrapassou o limite da peça ou adicionou uma malha.");
    }
    pintura.limpar();
    if (pintura.quantidade || p.uniforms.pinturaQtd.value || p.uniforms.pinturaInicio.value) {
      throw new Error("A limpeza precisa zerar a fila de carimbos.");
    }

    const ordenadas = duracoes.slice(1).sort((a, b) => a - b);
    return {
      carimbos: pontos.length,
      conservados: capacidade,
      primeiroMs: duracoes[0],
      p95Ms: ordenadas[Math.ceil(ordenadas.length * 0.95) - 1],
    };
  } finally {
    pintura.limpar();
    p.textura.dispose();
    malha.material.dispose();
    material.dispose();
  }
}
