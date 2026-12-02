import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const { chromium } = process.env.PLAYWRIGHT_MODULE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
  : await import("playwright");
const base = new URL(process.env.SCAN_BASE_URL || "http://127.0.0.1:3000/");
const software = process.env.SCAN_SOFTWARE_GL === "1";
const saida = process.env.SCAN_RESULTADOS;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: software ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [],
});

try {
  const viewport = { width: 393, height: 852 };
  const context = await browser.newContext({
    viewport, deviceScaleFactor: software ? 0.5 : 1, hasTouch: true, isMobile: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);
  const pedidos = [];
  const erros = [];
  page.on("request", (pedido) => pedidos.push(new URL(pedido.url())));
  page.on("pageerror", (erro) => erros.push(erro.message));
  await page.addInitScript(() => {
    const obterContexto = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (tipo, opcoes) {
      const contexto = tipo === "webgl2" ? { ...opcoes, preserveDrawingBuffer: true } : opcoes;
      return obterContexto.call(this, tipo, contexto);
    };
    window.gestosDePermissao = [];
    window.permissaoMovimento = "granted";
    DeviceOrientationEvent.requestPermission = async () => {
      window.gestosDePermissao.push(navigator.userActivation.isActive);
      return window.permissaoMovimento;
    };
  });

  await page.goto(new URL("gaussian-splatting/", base).href);
  await page.getByRole("link", { name: "Ver scan · Grand Courts" }).tap();
  await page.getByRole("heading", { name: "Grand Courts", exact: true }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("scan"), "grand-courts");
  assert.equal(await page.getByRole("link", { name: "Grand Courts, Art Gallery of NSW" }).getAttribute("href"),
    "https://superspl.at/scene/4fc17f06");
  assert.equal(pedidos.some((url) => /\.(sog|radc?)$/.test(url.pathname)), false);

  await page.getByRole("button", { name: "Explorar scan" }).tap();
  await page.locator("#controles").waitFor();
  assert.deepEqual(await page.evaluate(() => window.gestosDePermissao), []);
  const aberturaMs = await page.evaluate(() => Math.round(performance.getEntriesByName("scan:abertura").at(-1).duration));
  const caminhoRad = new URL("gaussian-splatting/dados/grand-courts/grand-courts-lod.rad", base).pathname;
  assert.ok(pedidos.some((url) => url.pathname === caminhoRad));
  assert.ok(pedidos.some((url) => url.pathname.endsWith("/grand-courts-lod-0.radc")));
  assert.equal(pedidos.some((url) => /apartment.*\.(sog|radc?)$/.test(url.pathname)), false);

  const canvas = page.locator("#cena");
  const estado = page.locator("#estado-movimento-scan");
  const movimento = page.locator("#movimento-scan");
  const quadro = () => page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }));
  async function capturar() {
    let anterior;
    for (let tentativa = 0; tentativa < 6; tentativa += 1) {
      await quadro();
      await page.waitForLoadState("networkidle");
      const dados = await canvas.evaluate((cena) => cena.toDataURL().split(",")[1]);
      const imagem = Buffer.from(dados, "base64");
      if (anterior?.equals(imagem)) return imagem;
      anterior = imagem;
    }
    throw new Error("A vista precisa estabilizar para ser comparada");
  }
  const emitir = (alpha, beta, gamma) => page.evaluate((valores) => {
    window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", valores));
  }, { alpha, beta, gamma });

  const inicial = await capturar();
  assert.ok(inicial.length > 10_000, "O canvas deve mostrar a galeria");
  await movimento.tap();
  await page.getByText("Segure o celular na vertical ou de lado para iniciar.").waitFor();
  await emitir(0, 90, 0);
  await estado.filter({ hasText: "Movimento ativo" }).waitFor();
  assert.ok((await capturar()).equals(inicial), "A primeira leitura preserva a vista");
  await emitir(26, 90, 0);
  const girada = await capturar();
  assert.ok(!girada.equals(inicial), "O giro do celular deve mudar a vista");
  await emitir(26, 110, 0);
  const inclinada = await capturar();
  assert.ok(!inclinada.equals(girada), "A inclinação deve mudar a altura da vista");

  await movimento.tap();
  assert.match(await estado.textContent(), /Controle por toque ativo/);
  await emitir(-40, 80, 0);
  assert.ok((await capturar()).equals(inclinada), "A vista fica na última direção após parar o sensor");

  await page.evaluate(() => { window.permissaoMovimento = "denied"; });
  await movimento.tap();
  await estado.filter({ hasText: "Permissão de movimento recusada" }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.gestosDePermissao), [true, true]);
  await canvas.scrollIntoViewIfNeeded();
  const cdp = await context.newCDPSession(page);
  const { x, y, width, height } = await canvas.boundingBox();
  const centro = { x: x + width / 2, y: y + height / 2 };
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [centro] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ ...centro, x: centro.x + 80 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  assert.ok(!(await capturar()).equals(inclinada), "O toque deve girar a vista após recusar a permissão");
  assert.ok(pedidos.every((url) => url.origin === base.origin));
  assert.deepEqual(erros, []);
  if (saida) {
    await mkdir(saida, { recursive: true });
    await Promise.all([
      writeFile(`${saida}/grand-courts-frente.png`, inicial),
      writeFile(`${saida}/grand-courts-giro.png`, girada),
      writeFile(`${saida}/grand-courts-inclinacao.png`, inclinada),
    ]);
  }
  console.log(JSON.stringify({ cena: "Grand Courts", navegador: browser.version(), viewport, aberturaMs }));
  console.log("Crédito, RAD sob demanda, gesto de permissão, giro, inclinação, parada e toque após recusa verificados.");
} finally {
  await browser.close();
}
