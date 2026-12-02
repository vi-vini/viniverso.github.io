import assert from "node:assert/strict";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = process.env.PLAYWRIGHT_MODULE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
  : await import("playwright");
const base = new URL(process.env.SCAN_BASE_URL || "http://127.0.0.1:3000/");
const estacoes = [
  { id: "clara", titulo: "Clara Camarão", modelo: "clara-camarao" },
  { id: "felipe", titulo: "Felipe Camarão", modelo: "felipe-camarao" },
  { id: "as-cartas", titulo: "Felipe e Clara Camarão", modelo: "felipe-clara" },
];
const software = process.env.SCAN_SOFTWARE_GL === "1";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: software ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [],
});

async function arrastarCanvas(context, page, canvas) {
  await canvas.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await canvas.boundingBox();
  const toque = { x: x + width / 2, y: y + height / 2 };
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [toque] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ ...toque, x: toque.x + 70 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

async function validarSala(context, page) {
  const { medidas, estacoes3d, pontos2d, direcoes3d, zonas } = await page.evaluate(async () => {
    const THREE = await import("three");
    const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
    const { zonaDoPonto } = await import("./geometria-sala.js");
    const definicao = await fetch("./dados/sala-piloto.json").then((r) => r.json());
    const { scene } = await new GLTFLoader().loadAsync("./dados/sala-piloto.glb");
    const limites = (nome) => new THREE.Box3().setFromObject(scene.getObjectByName(nome));
    const piso = limites("piso");
    const oeste = limites("parede-oeste");
    const leste = limites("parede-leste");
    const fundo = limites("parede-fundo");
    const entradaOeste = limites("parede-entrada-oeste");
    const entradaLeste = limites("parede-entrada-leste");
    const largura = leste.min.x - oeste.max.x;
    const profundidade = entradaOeste.min.z - fundo.max.z;
    const pontos = Array.from(document.querySelectorAll("#planta [data-estacao]"));
    const estacoes = pontos.map((ponto) => scene.getObjectByName(`estacao-${ponto.dataset.estacao}`));
    return {
      medidas: [largura, profundidade, oeste.max.y - piso.max.y, entradaLeste.min.x - entradaOeste.max.x,
        limites("verga-entrada").min.y - piso.max.y, Math.hypot(largura, profundidade)],
      estacoes3d: estacoes.map((estacao) => estacao.getWorldPosition(new THREE.Vector3()).toArray()),
      direcoes3d: estacoes.map((estacao) => new THREE.Vector3(0, 0, -1)
        .applyQuaternion(estacao.getWorldQuaternion(new THREE.Quaternion())).toArray().map((valor) => Math.round(valor) || 0)),
      pontos2d: pontos.map((ponto) => [ponto.cx.baseVal.value, ponto.cy.baseVal.value]),
      zonas: [[1.5, 1.6], [6.5, 1.6], [6, 5.2], [4, 1], [3, 4.4], [-0.01, 2], [4, 6]]
        .map(([x, z]) => zonaDoPonto(definicao.zonas, x, z)?.id ?? null),
    };
  });

  const esperadas = [8, 6, 3.2, 1.6, 2.2, 10];
  const erros = medidas.map((medida, i) => Math.abs(medida - esperadas[i]));
  assert.ok(erros.every((erro) => erro <= 0.001), `Medidas do GLB fora de 1 mm: ${medidas}`);
  assert.deepEqual(estacoes3d, [[1.5, 0, 1.6], [6.5, 0, 1.6], [6, 0, 5.2]]);
  assert.deepEqual(direcoes3d, [[0, 0, -1], [0, 0, -1], [1, 0, 0]]);
  const desvios = pontos2d.map(([x, z], i) => Math.hypot(x - estacoes3d[i][0], z - estacoes3d[i][2]));
  assert.ok(desvios.every((desvio) => desvio <= 0.001), "Mapa e estação do GLB precisam coincidir dentro de 1 mm");
  assert.deepEqual(zonas, ["oeste", "leste", "entrada", "leste", "entrada", null, null]);
  console.log(`Seis medidas do GLB e três estações no mapa desviaram no máximo ${(Math.max(...erros, ...desvios) * 1000).toFixed(4)} mm da referência sintética.`);

  const modelo = "**/sala-piloto.glb";
  await page.route(modelo, (route) => route.abort());
  await page.getByRole("button", { name: "Abrir sala em 3D" }).tap();
  await page.getByText("A planta continua disponível.", { exact: false }).waitFor();
  assert.ok(await page.locator("#planta").isVisible());
  await page.unroute(modelo);
  await page.getByRole("button", { name: "Tentar novamente" }).tap();
  await page.getByRole("button", { name: "Restaurar vista" }).waitFor();
  const canvas = page.locator("#cena-sala");
  const inicial = await canvas.screenshot();
  assert.ok(inicial.length > 3000, "O canvas deve conter a geometria da sala");
  await arrastarCanvas(context, page, canvas);
  assert.notDeepEqual(await canvas.screenshot(), inicial, "Girar por toque precisa mudar a vista da sala");
  await page.getByRole("button", { name: "Restaurar vista" }).tap();
  await page.getByRole("button", { name: "Felipe Camarão", exact: true }).tap();
  assert.ok(await page.locator("#posicao-estacao").filter({ hasText: "Felipe Camarão · Ala leste" }).isVisible());
  assert.ok(await page.locator('#planta [data-estacao="felipe"].selecionada').count());
  await page.getByRole("button", { name: "Clara Camarão", exact: true }).tap();
  assert.equal(await page.evaluate(() => window.pedidosDeSensor), 0);
  assert.equal(await page.evaluate(() => performance.getEntriesByType("resource").some(({ name }) => /\.(sog|radc?)$/.test(name))), false);
  console.log("Sala em 3D, rotação por toque, seleção de estação e recuperação após falha do GLB verificadas.");
}

async function validarMovimento(context, page) {
  const ligar = page.getByRole("button", { name: "Usar movimento do celular" });
  const parar = page.getByRole("button", { name: "Parar movimento do celular" });
  const estado = (texto) => page.locator("#estado-movimento").filter({ hasText: texto }).waitFor();
  const canvas = page.locator("#cena-sala");
  const pedidos = [];
  const observar = (request) => pedidos.push(request.url());
  page.on("request", observar);

  await page.evaluate(() => {
    window.sensorDoTeste = DeviceOrientationEvent;
    window.permissaoDoTeste = "denied";
    window.tentativasDeMovimento = [];
    DeviceOrientationEvent.requestPermission = () => {
      window.tentativasDeMovimento.push(navigator.userActivation.isActive);
      return Promise.resolve(window.permissaoDoTeste);
    };
  });
  assert.equal(await page.evaluate(() => window.tentativasDeMovimento.length), 0);
  await ligar.tap();
  await estado("Permissão de movimento recusada");
  assert.ok(await page.locator("#instrucoes-sala").isVisible());
  assert.deepEqual(await page.evaluate(() => window.tentativasDeMovimento), [true]);

  await page.evaluate(() => { window.DeviceOrientationEvent = undefined; });
  await ligar.tap();
  await estado("Movimento indisponível neste navegador");
  await page.evaluate(() => { window.DeviceOrientationEvent = window.sensorDoTeste; });

  await page.evaluate(() => { window.permissaoDoTeste = "granted"; });
  await ligar.tap();
  await estado("Segure o celular");
  await estado("Sem resposta útil do sensor");
  assert.ok(await ligar.isVisible());

  await ligar.tap();
  await estado("Segure o celular");
  const baseRetrato = await canvas.screenshot();
  const emitir = ([alpha, beta, gamma]) => page.evaluate(async (valores) => {
    const [alpha, beta, gamma] = valores;
    window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha, beta, gamma }));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, [alpha, beta, gamma]);
  await emitir([0, 0, 0]);
  await estado("Segure o celular");
  await emitir([20, 80, 0]);
  await estado("Movimento ativo");
  assert.ok((await canvas.screenshot()).equals(baseRetrato), "A primeira amostra deve preservar a vista");

  const cdp = await context.newCDPSession(page);
  async function orientarTela(width, height, type, angle) {
    await page.setViewportSize({ width, height });
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width, height, mobile: true, deviceScaleFactor: 1, screenOrientation: { type, angle },
    });
    await page.waitForFunction(({ width, angle }) => screen.orientation.angle === angle && innerWidth === width, { width, angle });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }
  await orientarTela(852, 393, "landscapePrimary", 90);
  const basePaisagem = await canvas.screenshot();
  await emitir([110, 0, -80]);
  assert.ok((await canvas.screenshot()).equals(basePaisagem), "Girar a tela no próprio plano deve preservar a vista");
  await emitir([145, 0, -70]);
  assert.ok(!(await canvas.screenshot()).equals(basePaisagem), "Giro e inclinação do aparelho devem mudar a vista");

  await orientarTela(393, 852, "portraitPrimary", 0);
  const antesDeVoltar = await canvas.screenshot();
  await emitir([55, 70, 0]);
  assert.ok((await canvas.screenshot()).equals(antesDeVoltar), "A volta para retrato deve preservar a direção do aparelho");

  await parar.tap();
  await estado("Controle por toque ativo");
  const parado = await canvas.screenshot();
  await emitir([180, 85, 0]);
  assert.ok((await canvas.screenshot()).equals(parado), "Depois de parar, os eventos do sensor não podem mover a vista");
  await arrastarCanvas(context, page, canvas);
  const movidoPorToque = await canvas.screenshot();
  assert.ok(!movidoPorToque.equals(parado), "O toque deve voltar ao parar o movimento");
  await canvas.press("ArrowLeft");
  assert.ok(!(await canvas.screenshot()).equals(movidoPorToque), "O teclado deve voltar ao parar o movimento");
  await cdp.detach();

  await ligar.tap();
  await estado("Segure o celular");
  await emitir([20, 80, 0]);
  await estado("Movimento ativo");
  await emitir([null, null, null]);
  await estado("Sem resposta útil do sensor");
  assert.ok(await page.locator("#instrucoes-sala").isVisible());

  const tentativas = await page.evaluate(() => {
    delete DeviceOrientationEvent.requestPermission;
    return window.tentativasDeMovimento.length;
  });
  await ligar.tap();
  await estado("Segure o celular");
  await emitir([20, 80, 0]);
  await estado("Movimento ativo");
  assert.equal(await page.evaluate(() => window.tentativasDeMovimento.length), tentativas);
  await page.evaluate(() => {
    const oculto = Object.getOwnPropertyDescriptor(document, "hidden");
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    if (oculto) Object.defineProperty(document, "hidden", oculto);
    else delete document.hidden;
  });
  await estado("Movimento pausado ao sair da página");
  assert.ok(await ligar.isVisible());

  await page.evaluate(() => {
    DeviceOrientationEvent.requestPermission = () => new Promise((resolve) => { window.resolverMovimento = resolve; });
  });
  await ligar.tap();
  await estado("Verificando a permissão");
  await parar.tap();
  await page.evaluate(() => window.resolverMovimento("granted"));
  await emitir([160, 85, 0]);
  await estado("Controle por toque ativo");
  assert.ok(await ligar.isVisible());
  page.off("request", observar);
  assert.deepEqual(pedidos, []);
  console.log("Orientação simulada: gesto de permissão, recusa, falta de dados, retrato/paisagem, parada e retorno ao modo manual passaram, com zero requisições.");
}

async function validarCirculacao(page) {
  const painel = page.locator("#circulacao");
  const resumo = () => painel.evaluate((elemento) => ({
    entradas: Array.from(elemento.querySelectorAll("[data-visitas]"), (zona) => Number(zona.dataset.visitas)),
    passagens: Array.from(elemento.querySelectorAll("#passagens-circulacao [data-origem]"), (linha) =>
      [linha.dataset.origem, linha.dataset.destino, Number(linha.cells[2].textContent)]),
  }));
  const estado = (texto) => painel.locator("#estado-circulacao").filter({ hasText: texto }).waitFor();
  const seletor = painel.getByLabel("Percurso fictício");
  const iniciar = painel.getByRole("button", { name: "Autorizar e simular" });
  const limpar = painel.getByRole("button", { name: "Limpar contagens" });
  const vazio = { entradas: [0, 0, 0], passagens: [] };
  const pedidos = [];
  const observar = (pedido) => pedidos.push(pedido.url());
  page.on("request", observar);
  const permissoesAntes = await page.evaluate(() => {
    if (window.DeviceOrientationEvent) DeviceOrientationEvent.requestPermission = () => {
      window.pedidosDeSensor += 1;
      return Promise.resolve("denied");
    };
    return window.pedidosDeSensor;
  });

  await painel.locator("summary").tap();
  assert.deepEqual(await resumo(), vazio);
  await painel.getByRole("button", { name: "Recusar contagem" }).tap();
  await estado("Contagem recusada");
  assert.deepEqual(await resumo(), vazio);
  await seletor.selectOption("remoto");
  await iniciar.tap();
  await estado("Visita remota");
  assert.deepEqual(await resumo(), vazio);

  await page.clock.install();
  await seletor.selectOption("completo");
  await iniciar.tap();
  await page.clock.runFor(4_500);
  await estado("Simulação concluída");
  assert.deepEqual(await resumo(), {
    entradas: [1, 1, 2],
    passagens: [["entrada", "oeste", 1], ["oeste", "leste", 1], ["leste", "entrada", 1]],
  });
  await limpar.tap();
  await seletor.selectOption("lacuna");
  await iniciar.tap();
  await page.clock.runFor(1_350);
  await estado("Posição desconhecida");
  await page.clock.runFor(4_500);
  await estado("Simulação concluída");
  assert.deepEqual(await resumo(), {
    entradas: [1, 1, 2], passagens: [["entrada", "oeste", 1], ["leste", "entrada", 1]],
  });

  await limpar.tap();
  await seletor.selectOption("completo");
  await painel.evaluate((elemento) => {
    elemento.querySelector("#iniciar-circulacao").click();
    elemento.querySelector("#parar-circulacao").click();
  });
  await estado("Contagem interrompida");
  await page.clock.runFor(6_000);
  assert.deepEqual(await resumo(), { entradas: [0, 0, 1], passagens: [] });
  await iniciar.tap();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.hidden;
  });
  await estado("Contagem interrompida ao ocultar");
  const antes = await resumo();
  await page.clock.runFor(6_000);
  assert.deepEqual(await resumo(), antes);

  await iniciar.tap();
  await painel.locator("summary").tap();
  await page.waitForFunction(() => document.querySelector("#estado-circulacao").textContent.includes("ao fechar o painel"));
  const aoFechar = await resumo();
  await page.clock.runFor(6_000);
  assert.deepEqual(await resumo(), aoFechar);
  assert.equal(await page.evaluate(() => window.pedidosDeSensor), permissoesAntes);
  page.off("request", observar);
  assert.deepEqual(pedidos, []);

  await page.reload();
  await painel.locator("summary").tap();
  assert.deepEqual(await resumo(), vazio);
  console.log("Circulação simulada: entradas, passagens, recusa, visita remota, lacuna, interrupção e descarte ao recarregar verificados.");
}

try {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  const threeLocal = process.env.THREE_LOCAL;
  if (threeLocal) {
    const cdn = "https://cdn.jsdelivr.net/npm/three@0.170.0/";
    await context.route(`${cdn}**`, (route) => route.fulfill({
      path: join(threeLocal, route.request().url().slice(cdn.length)), contentType: "text/javascript",
    }));
  }
  await context.addInitScript(() => {
    window.pedidosDeSensor = 0;
    function recusar() {
      window.pedidosDeSensor += 1;
      return Promise.reject(new Error("Sensor recusado pelo teste"));
    }
    if (window.DeviceOrientationEvent) window.DeviceOrientationEvent.requestPermission = recusar;
    if (window.DeviceMotionEvent) window.DeviceMotionEvent.requestPermission = recusar;
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = recusar;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition = recusar;
      navigator.geolocation.watchPosition = recusar;
    }
  });

  const page = await context.newPage();
  const erros = [];
  page.on("pageerror", (erro) => erros.push(erro.message));
  await page.goto(new URL("#qr-codes", base).href);
  await page.locator("#qrestacoes .qrcard").last().waitFor();
  assert.equal(await page.locator("#qrestacoes .qrcard").count(), 3);
  const baseImpressao = "https://example.org/viniverso/index.html";
  await page.locator("#base").fill(baseImpressao);
  await page.locator("#qrestacoes code").filter({ hasText: "example.org" }).first().waitFor();
  assert.ok((await page.locator("#qrlist code").first().textContent()).startsWith(`${baseImpressao}#modelo-`));

  const links = [];
  for (const [i, estacao] of estacoes.entries()) {
    const cartao = page.locator("#qrestacoes .qrcard").nth(i);
    const qr = `https://example.org/viniverso/gaussian-splatting/?galeria=piloto&estacao=${estacao.id}`;
    assert.equal(await cartao.locator("h4").textContent(), estacao.titulo);
    assert.equal(await cartao.locator("code").textContent(), qr);
    assert.equal(await cartao.locator("svg").evaluate((svg, url) => {
      const q = window.qrcode(0, "M");
      q.addData(url);
      q.make();
      const markup = q.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
      const esperado = new DOMParser().parseFromString(markup, "image/svg+xml");
      return svg.querySelector("path").getAttribute("d") === esperado.querySelector("path").getAttribute("d");
    }, qr), true);
    links.push(await cartao.getByRole("link", { name: "Abrir" }).getAttribute("href"));
  }

  for (const [i, estacao] of estacoes.entries()) {
    const pedidos = [];
    const observar = (request) => pedidos.push(request.url());
    page.on("request", observar);
    await page.goto(links[i]);
    assert.equal(await page.locator("h1").textContent(), estacao.titulo);
    assert.ok(await page.locator("#imagem-obra").evaluate((img) => img.complete && img.naturalWidth > 0));
    assert.equal(await page.getByRole("link", { name: "Ver obra em 3D" }).getAttribute("href"),
      new URL(`#modelo-${estacao.modelo}`, base).href);
    assert.equal(await page.getByRole("link", { name: "Ver galeria" }).getAttribute("href"),
      new URL(`gaussian-splatting/sala.html?galeria=piloto&estacao=${estacao.id}`, base).href);
    assert.ok(await page.getByRole("button", { name: "Explorar scan" }).isVisible());
    assert.equal(await page.evaluate(() => window.pedidosDeSensor), 0);
    assert.equal(pedidos.some((url) => /\.(sog|radc?)$|spark\.module|\/modelos\//.test(url)), false);
    page.off("request", observar);
  }

  for (const query of ["galeria=piloto&estacao=ausente", "galeria=piloto&estacao=clara&estacao=felipe", "estacao=clara"]) {
    await page.goto(new URL(`gaussian-splatting/?${query}`, base).href);
    assert.ok(await page.getByText("Esta estação não está disponível.", { exact: false }).isVisible());
    assert.equal(await page.getByRole("link", { name: "Ver obra em 3D" }).count(), 0);
    assert.equal(await page.locator("#lista-estacoes a").count(), 3);
    assert.ok(await page.getByRole("button", { name: "Explorar scan" }).isVisible());
  }

  await page.getByRole("link", { name: "Clara Camarão", exact: true }).tap();
  await page.getByRole("link", { name: "Ver galeria" }).tap();
  await page.getByRole("heading", { name: "Sala de teste" }).waitFor();
  await page.locator("#planta").waitFor();
  assert.ok(await page.locator("#posicao-estacao").filter({ hasText: "Clara Camarão · Ala oeste" }).isVisible());
  assert.equal(await page.evaluate(() => performance.getEntriesByType("resource").some(({ name }) => /sala-piloto\.glb|\.(sog|radc?)$/.test(name))), false);
  await validarSala(context, page);
  await validarMovimento(context, page);
  await validarCirculacao(page);
  await page.getByRole("link", { name: "Ver obra em 3D" }).tap();
  await page.waitForURL(new URL("#modelo-clara-camarao", base).href);
  assert.ok(await page.getByRole("main", { name: "Visualizador 3D" }).isVisible());
  if (process.env.VERIFICAR_MODELO === "1") {
    await page.locator("#vinfo").filter({ hasText: /triângulos/ }).waitFor({ timeout: 90_000 });
    console.log("Modelo real Clara Camarão carregado no visualizador existente.");
  }
  assert.deepEqual(erros, []);
  console.log(`Chromium ${browser.version()} 393 × 852: três QRs, visita remota, recuperação de estação, toque e links validados.`);
} finally {
  await browser.close();
}
