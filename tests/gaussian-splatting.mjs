// Sirva a raiz do repositório e instale Playwright antes de rodar. Consulte APERFEICOAMENTO.md.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const { chromium } = process.env.PLAYWRIGHT_MODULE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
  : await import("playwright");
const base = new URL(process.env.SCAN_BASE_URL || "http://127.0.0.1:3000/");
const saida = process.env.SCAN_RESULTADOS;
const software = process.env.SCAN_SOFTWARE_GL === "1";
if (saida) await mkdir(saida, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: software
    ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    : [],
});

async function virarComToque(context, page, canvas) {
  const { x, y, width, height } = await canvas.boundingBox();
  const ponto = { x: x + width / 2, y: y + height / 2 };
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [ponto] });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove", touchPoints: [{ ...ponto, x: ponto.x + 80 }],
  });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

async function validarVisor({ nome, viewport, toque }) {
  const densidade = software ? 0.5 : 1;
  const context = await browser.newContext({ viewport, deviceScaleFactor: densidade, hasTouch: toque, isMobile: toque });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(60_000);
    const erros = [];
    const pedidos = [];
    page.on("pageerror", (erro) => erros.push(erro.message));
    page.on("request", (req) => pedidos.push(new URL(req.url()).pathname));
    await page.addInitScript(() => {
      window.violacoesCsp = [];
      document.addEventListener("securitypolicyviolation", (evento) => {
        window.violacoesCsp.push(`${evento.violatedDirective} ${evento.blockedURI}`);
      });
    });
    await page.goto(base.href, { waitUntil: "domcontentloaded" });
    assert.equal(pedidos.some((url) => url.includes("/gaussian-splatting/")), false);
    await page.getByRole("link", { name: "Scans 3D experimentais" }).click();
    assert.equal(await page.title(), "Scans 3D · Viniverso");
    assert.equal(pedidos.some((url) => /\.(sog)$|\/(spark|three)\.module\.min\.js$/.test(url)), false);

    const respostaScan = page.waitForResponse((resposta) => resposta.url().endsWith("/apartment.sog"));
    await page.getByRole("button", { name: "Explorar scan" }).click();
    await page.locator("#controles").waitFor({ state: "visible", timeout: 60_000 });
    const resposta = await respostaScan;
    assert.equal(resposta.ok(), true);
    assert.equal(await page.locator("#detalhe").inputValue(), toque ? "leve" : "alto");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const canvas = page.locator("#cena");
    const { x, y, width, height } = await canvas.boundingBox();
    const recorte = { x: x + 8, y: y + 8, width: width - 16, height: height - 16 };
    const capturar = (sufixo) => page.screenshot({ clip: recorte, path: saida && sufixo ? `${saida}/${nome}${sufixo}.png` : undefined });
    const inicial = await capturar("-scan");
    assert.ok(inicial.length > 25_000, "O canvas deve conter uma imagem detalhada do scan");

    await page.locator("#referencia").check();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const referencia = await capturar("-objeto");
    assert.notDeepEqual(referencia, inicial, "A malha precisa aparecer na mesma vista do scan");
    await page.locator("#referencia").uncheck();

    if (toque) {
      await virarComToque(context, page, canvas);
    } else {
      await canvas.focus();
      await canvas.press("Shift+ArrowRight");
    }
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const virado = await capturar();
    assert.notDeepEqual(virado, inicial, "Virar a câmera deve mudar a vista");
    const frente = page.getByRole("button", { name: "Frente" });
    if (toque) await frente.tap();
    else await frente.click();
    const reiniciar = page.getByRole("button", { name: "Voltar ao início" });
    if (toque) await reiniciar.tap();
    else await reiniciar.click();

    const dados = await canvas.evaluate(async (cena) => {
      const gl = cena.getContext("webgl2");
      const debug = gl.getExtension("WEBGL_debug_renderer_info");
      const gpu = debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
      const abertura = performance.getEntriesByName("scan:abertura").at(-1).duration;
      const amostras = [];
      let inicio;
      await new Promise((resolve) => {
        function amostrar(agora) {
          inicio ??= agora;
          amostras.push(agora);
          const inverter = amostras.length % 8 < 4;
          cena.dispatchEvent(new KeyboardEvent("keydown", {
            key: inverter ? "ArrowRight" : "ArrowLeft", shiftKey: true,
          }));
          if (agora - inicio < 4_000) requestAnimationFrame(amostrar);
          else resolve();
        }
        requestAnimationFrame(amostrar);
      });
      const intervalos = amostras.slice(1).map((fim, i) => fim - amostras[i]).sort((a, b) => a - b);
      const p95 = intervalos.length >= 20 ? intervalos[Math.ceil(0.95 * intervalos.length) - 1] : null;
      return { gpu, aberturaMs: Math.round(abertura), p95Ms: p95 === null ? null : Number(p95.toFixed(1)),
        maiorIntervaloMs: Math.round(intervalos.at(-1)), quadros: intervalos.length };
    });
    assert.deepEqual(await page.evaluate(() => window.violacoesCsp), []);
    assert.deepEqual(erros, []);
    console.log(JSON.stringify({ nome, viewport, densidade, navegador: browser.version(),
      bytesScan: Number(resposta.headers()["content-length"]), ...dados }));
  } finally {
    await context.close();
  }
}

try {
  const desktop = software ? { width: 800, height: 600 } : { width: 1280, height: 800 };
  await validarVisor({ nome: "desktop", viewport: desktop, toque: false });
  await validarVisor({ nome: "movel", viewport: { width: 393, height: 852 }, toque: true });

  const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: software ? 0.5 : 1 });
  try {
    const scan = "**/apartment.sog";
    await page.route(scan, (route) => route.abort());
    await page.goto(new URL("gaussian-splatting/", base).href);
    await page.getByRole("button", { name: "Explorar scan" }).click();
    await page.getByText("O arquivo do scan não carregou.", { exact: false }).waitFor();
    await page.unroute(scan);
    await page.getByRole("button", { name: "Tentar novamente" }).click();
    await page.locator("#controles").waitFor({ state: "visible", timeout: 60_000 });
    console.log("Falha de download, mensagem e nova tentativa verificadas.");
  } finally {
    await page.close();
  }
} finally {
  await browser.close();
}
