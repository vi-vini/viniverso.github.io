import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const { chromium } = process.env.PLAYWRIGHT_MODULE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
  : await import("playwright");
const base = new URL(process.env.SCAN_BASE_URL || "http://127.0.0.1:3000/");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });

try {
  const contexto = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  await contexto.addInitScript(() => {
    window.pedidosDeSensor = 0;
    const registrar = () => { window.pedidosDeSensor += 1; };
    if (window.DeviceOrientationEvent) DeviceOrientationEvent.requestPermission = registrar;
    if (window.DeviceMotionEvent) DeviceMotionEvent.requestPermission = registrar;
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = registrar;
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition = registrar;
  });
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on("pageerror", (erro) => erros.push(erro.message));
  await pagina.goto(new URL("gaussian-splatting/sala.html?galeria=piloto&estacao=clara", base).href);
  await pagina.getByRole("link", { name: "Testar localização por marcador" }).tap();
  const modo = pagina.getByLabel("Enquadramento");
  await pagina.locator('#imagem-pose[data-pose="estimada"]').waitFor();
  assert.equal(await pagina.locator("#zona-pose").textContent(), "Ala leste");

  const pedidos = [];
  const observar = (pedido) => pedidos.push(pedido.url());
  pagina.on("request", observar);
  await modo.selectOption("obliquo");
  assert.equal(await pagina.locator("#zona-pose").textContent(), "Ala oeste");
  await modo.selectOption("obra");
  assert.match(await pagina.locator("#estado-pose").textContent(), /QR de obra detectado\. Posição desconhecida/);
  assert.equal(await pagina.locator("#zona-pose").textContent(), "—");
  await modo.selectOption("ausente");
  assert.match(await pagina.locator("#estado-pose").textContent(), /^Posição desconhecida/);
  assert.equal(await pagina.locator(".pose-estimada").isVisible(), false);
  await modo.selectOption("frontal");
  assert.equal(await pagina.locator("#zona-pose").textContent(), "Ala leste");
  assert.equal(await pagina.evaluate(() => window.pedidosDeSensor), 0);
  pagina.off("request", observar);
  assert.deepEqual(pedidos, []);

  const baixar = pagina.waitForEvent("download");
  await pagina.getByRole("link", { name: "Baixar marcador para ensaio físico" }).tap();
  const arquivo = await baixar;
  const svg = await readFile(await arquivo.path(), "utf8");
  const medidas = await pagina.evaluate((conteudo) => {
    const xml = new DOMParser().parseFromString(conteudo, "image/svg+xml");
    const raiz = xml.documentElement;
    return { tamanho: parseFloat(raiz.getAttribute("width")), unidades: raiz.viewBox.baseVal.width };
  }, svg);
  assert.ok(Math.abs(medidas.tamanho * (medidas.unidades - 8) / medidas.unidades - 240) < .01);

  const resultados = await pagina.evaluate(async () => {
    const { CAMERA_SINTETICA, criarCodigo, desenharQuadro } = await import("./quadro-pose.js");
    const { estimarPoseMarcador } = await import("./pose-marcador.js");
    const { zonaDoPonto } = await import("./geometria-sala.js");
    const sala = await fetch("./dados/sala-piloto.json").then((resposta) => resposta.json());
    const codigo = criarCodigo(sala.marcadorPose.codigo);
    const canvas = document.createElement("canvas");
    const posicoes = [.9, 1.45, 2.15, 2.8, 4.8].flatMap((z, i) =>
      [-.85, -.45, .3, .62, .9].map((dx, j) => [4 + dx, 1.27 + ((i + j) % 4) * .15, z]));
    return [.14, sala.marcadorPose.lado].map((lado) => {
      const marcador = { ...sala.marcadorPose, lado };
      const aceitos = [];
      for (const posicao of posicoes) {
        const img = desenharQuadro(canvas, marcador, posicao, codigo);
        const leitura = window.jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
        const pose = estimarPoseMarcador(leitura, marcador, CAMERA_SINTETICA);
        const obtida = pose && zonaDoPonto(sala.zonas, pose.posicao[0], pose.posicao[2]);
        if (!obtida) continue;
        const esperada = zonaDoPonto(sala.zonas, posicao[0], posicao[2]);
        const erro = Math.hypot(posicao[0] - pose.posicao[0], posicao[2] - pose.posicao[2]);
        aceitos.push({ erro, correta: obtida.id === esperada.id });
      }
      const erros = aceitos.map((caso) => caso.erro).sort((a, b) => a - b);
      return { lado, total: posicoes.length, aceitos: aceitos.length, zonasCorretas: aceitos.filter((caso) => caso.correta).length,
        p90: erros[Math.ceil(.9 * erros.length) - 1], maior: erros.at(-1) };
    });
  });
  const [referencia, escolhido] = resultados;
  assert.equal(escolhido.total, 25);
  assert.ok(escolhido.aceitos > referencia.aceitos && escolhido.aceitos / escolhido.total >= .8, JSON.stringify(resultados));
  assert.ok(escolhido.zonasCorretas / escolhido.aceitos >= .9 && escolhido.p90 <= 1, JSON.stringify(resultados));
  assert.deepEqual(erros, []);
  console.log(`Chromium ${browser.version()}, 393 × 852. ${JSON.stringify(resultados)}`);
  console.log("QR de obra, marcador ausente, referência imprimível e processamento local verificados.");
} finally {
  await browser.close();
}
