import { criarPintura } from "../metaverso3d/fx/pintura-escultura.js";

function copiarSaia({ THREE, cena }) {
  const saia = cena.getObjectByName("Estação Clara Camarão")?.getObjectByName("saia");
  if (!saia?.userData.pintura) throw new Error("Abra o laboratório com escultura=pintar e aguarde a Clara Camarão.");

  const material = saia.material.clone();
  const malha = new THREE.Mesh(saia.geometry, material);
  malha.matrix.copy(saia.matrixWorld);
  malha.matrixAutoUpdate = false;
  malha.updateMatrixWorld(true);
  return { malha, material, capacidade: saia.userData.pintura.capacidade };
}

export function testarPinturaShader(jogo) {
  const { THREE } = jogo;
  const { malha, material } = copiarSaia(jogo);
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

    const esperado = new THREE.Box3();
    for (let i = 0; i < capacidade * 8; i += 8) {
      const raio = p.dados[i + 3];
      esperado.expandByPoint(ponto.fromArray(p.dados, i).addScalar(-raio));
      esperado.expandByPoint(ponto.fromArray(p.dados, i).addScalar(raio));
    }
    if (!p.limites.equals(esperado)) throw new Error("A região pintada conservou limites de carimbos descartados.");
    const restaurar = pintura.suspender();
    if (!p.limites.isEmpty()) throw new Error("A sessão temporária manteve os limites da pintura anterior.");
    restaurar();
    if (pintura.quantidade !== capacidade || !p.limites.equals(esperado)) {
      throw new Error("A restauração da pintura perdeu os limites das marcas.");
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

export function medirQuadrosPintura(jogo = window.jogo) {
  const { THREE, r } = jogo;
  const { malha, material, capacidade } = copiarSaia(jogo);
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(0x172037);
  cena.add(new THREE.AmbientLight(0xffffff, 2), malha);
  const centro = new THREE.Box3().setFromObject(malha).getCenter(new THREE.Vector3());
  const camera = new THREE.OrthographicCamera(-0.8, 0.8, 0.8, -0.8, 0.01, 10);
  camera.position.copy(centro).add(new THREE.Vector3(0, 0, 2.2));
  camera.lookAt(centro);
  camera.updateMatrixWorld();

  const ray = new THREE.Raycaster();
  ray.firstHitOnly = true;
  const ndc = new THREE.Vector2();
  const acertar = (x, y) => {
    ray.setFromCamera(ndc.set(x, y), camera);
    return ray.intersectObject(malha, false)[0];
  };
  const primeiro = acertar(0, 0);
  if (!primeiro) throw new Error("A mira da bancada precisa atingir a saia.");

  const lado = 192;
  const alvo = new THREE.WebGLRenderTarget(lado, lado);
  const anterior = r.getRenderTarget();
  const pixel = new Uint8Array(4);
  const pintura = criarPintura(capacidade);
  pintura.preparar([malha]);
  const renderizar = () => {
    r.render(cena, camera);
    r.readRenderTargetPixels(alvo, lado / 2, lado / 2, 1, 1, pixel);
  };
  const carimbar = hit => {
    pintura.comecarTraco();
    pintura.pintar(hit);
  };
  function medir(nome) {
    for (let i = 0; i < 3; i++) renderizar();
    const amostras = [];
    for (let i = 0; i < 15; i++) {
      const inicio = performance.now();
      renderizar();
      amostras.push(performance.now() - inicio);
    }
    amostras.sort((a, b) => a - b);
    return { nome, marcas: pintura.quantidade, chamadas: r.info.render.calls, medianaMs: amostras[7], p95Ms: amostras[14] };
  }
  function preencher(escala) {
    pintura.limpar();
    const pontos = [];
    for (let i = 0; i < 625; i++) {
      const j = (i * 211) % 625;
      const hit = acertar((j % 25 - 12) * escala / 12, (Math.floor(j / 25) - 12) * escala / 12);
      if (hit) pontos.push(hit);
    }
    if (!pontos.length) throw new Error("A grade da bancada precisa atingir a saia.");
    for (let i = 0; i < capacidade; i++) carimbar(pontos[i % pontos.length]);
  }

  try {
    r.setRenderTarget(alvo);
    const quadros = [medir("Limpa")];
    const inicio = performance.now();
    carimbar(primeiro);
    const primeiroCpuMs = performance.now() - inicio;
    renderizar();
    const primeiroQuadroMs = performance.now() - inicio;
    quadros.push(medir("Um carimbo"));
    preencher(0.25);
    quadros.push(medir("Carimbos agrupados"));
    preencher(0.9);
    quadros.push(medir("Carimbos dispersos"));
    const gl = r.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderizador = gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    return { renderizador, lado, primeiroCpuMs, primeiroQuadroMs, quadros };
  } finally {
    r.setRenderTarget(anterior);
    alvo.dispose();
    pintura.limpar();
    malha.userData.pintura.textura.dispose();
    malha.material.dispose();
    material.dispose();
  }
}
