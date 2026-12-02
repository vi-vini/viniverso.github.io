import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { enderecoEstacao, galeriaPiloto } from "../gaussian-splatting/estacoes.js";

const { chromium } = process.env.PLAYWRIGHT_MODULE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
  : await import("playwright");
const base = new URL(process.env.SCAN_BASE_URL || "http://127.0.0.1:3000/");
const repeticoes = Number(process.env.SCAN_REPETICOES ?? 3);
const viewport = { width: 393, height: 852 };
const software = process.env.SCAN_SOFTWARE_GL === "1";
const densidade = software ? 0.5 : 1;
const rede = { offline: false, latency: 80, downloadThroughput: 25_000_000 / 8, uploadThroughput: 10_000_000 / 8 };
const dados3d = /\.(?:glb(?:\.wasm)?|sog|radc?)$|\/spark\.module[^/]*\.js$/;

assert.ok(Number.isSafeInteger(repeticoes) && repeticoes > 0);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: software ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [],
});

function instrumentar({ titulo }) {
  window.pedidosDeSensor = 0;
  const recusar = () => { window.pedidosDeSensor += 1; };
  if (window.DeviceOrientationEvent) DeviceOrientationEvent.requestPermission = async () => {
    recusar();
    return "denied";
  };
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition = recusar;
    navigator.geolocation.watchPosition = recusar;
  }
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => {
    recusar();
    throw new DOMException("Recusado no teste", "NotAllowedError");
  };

  function visivel(seletor) {
    return Boolean(document.querySelector(seletor)?.getClientRects().length);
  }
  function marcarQuando(nome, pronto) {
    function verificar() {
      if (pronto()) requestAnimationFrame(() => performance.mark(nome));
      else requestAnimationFrame(verificar);
    }
    requestAnimationFrame(verificar);
  }

  if (location.pathname.endsWith("/sala.html")) {
    marcarQuando("piloto:planta", () => visivel("#planta") &&
      document.querySelector("#posicao-estacao")?.textContent.startsWith(titulo) &&
      document.querySelector("#abrir-sala:enabled"));
    document.addEventListener("click", (evento) => {
      if (!evento.target.closest("#abrir-sala")) return;
      performance.mark("piloto:abrir-glb");
      marcarQuando("piloto:glb", () => visivel("#cena-sala") && visivel("#controles-sala"));
    }, { capture: true });
  } else {
    const fotoPronta = () => {
      const imagem = document.querySelector("#imagem-obra");
      return imagem?.complete && imagem.naturalWidth > 0;
    };
    marcarQuando("piloto:obra", () => document.querySelector("h1")?.textContent === titulo &&
      visivel("#ver-obra") && visivel("#ver-galeria") && fotoPronta());
  }
}

async function medir(estacao, rodada) {
  const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: densidade });
  try {
    const page = await context.newPage();
    const requisicoes = [];
    const erros = [];
    page.on("request", (req) => requisicoes.push(new URL(req.url()).pathname));
    page.on("pageerror", (erro) => erros.push(erro.message));
    await page.addInitScript(instrumentar, { titulo: estacao.titulo });
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", rede);

    const marca = async (nome) => {
      await page.waitForFunction((nome) => performance.getEntriesByName(nome).length > 0, nome);
      return await page.evaluate((nome) => performance.getEntriesByName(nome).at(-1).startTime, nome);
    };
    await page.goto(enderecoEstacao(base, estacao).href, { waitUntil: "domcontentloaded" });
    const obraMs = await marca("piloto:obra");
    assert.equal(await page.getByRole("link", { name: "Ver obra em 3D" }).getAttribute("href"),
      new URL(`#modelo-${estacao.modelo}`, base).href);
    assert.equal(await page.evaluate(() => window.pedidosDeSensor), 0);
    await page.getByRole("link", { name: "Ver galeria" }).tap();
    await page.waitForURL((url) => url.pathname.endsWith("/sala.html") && url.searchParams.get("estacao") === estacao.id);
    const plantaMs = await marca("piloto:planta");
    assert.equal(requisicoes.some((caminho) => dados3d.test(caminho)), false);

    await page.getByRole("button", { name: "Abrir sala em 3D" }).tap();
    const glbPronto = await marca("piloto:glb");
    const dados = await page.evaluate((glbPronto) => {
      const pedido = performance.getEntriesByName("piloto:abrir-glb").at(-1).startTime;
      const recursos = performance.getEntriesByType("resource");
      const glb = recursos.find(({ name }) => name.endsWith("/sala-piloto.glb"));
      const dependencias = recursos.filter(({ name }) => /\/(three\.core\.min|GLTFLoader|OrbitControls)\.js$/.test(name));
      return {
        glbMs: Math.round(glbPronto - pedido),
        inicioGlbMs: Math.round(glb.startTime - pedido),
        fimDependenciasMs: Math.round(Math.max(...dependencias.map(({ responseEnd }) => responseEnd)) - pedido),
        bytesGlb: glb.encodedBodySize,
        pedidosSensor: window.pedidosDeSensor,
      };
    }, glbPronto);
    assert.equal(dados.pedidosSensor, 0);
    assert.ok(dados.bytesGlb > 0 && dados.inicioGlbMs >= 0 && Number.isFinite(dados.fimDependenciasMs));
    assert.deepEqual(requisicoes.filter((caminho) => dados3d.test(caminho)),
      [new URL("gaussian-splatting/dados/sala-piloto.glb", base).pathname]);
    assert.deepEqual(erros, []);
    return { rodada, estacao: estacao.id, navegador: browser.version(), viewport, densidade,
      rede, obraMs: Math.round(obraMs), plantaMs: Math.round(plantaMs), ...dados };
  } finally {
    await context.close();
  }
}

try {
  for (let rodada = 1; rodada <= repeticoes; rodada += 1) {
    for (const estacao of galeriaPiloto.estacoes) console.log(JSON.stringify(await medir(estacao, rodada)));
  }
} finally {
  await browser.close();
}
