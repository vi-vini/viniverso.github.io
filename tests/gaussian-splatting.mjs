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

async function validarVisor({ nome, viewport, toque, formato }) {
  const densidade = software ? 0.5 : 1;
  const context = await browser.newContext({
    viewport, deviceScaleFactor: densidade, hasTouch: toque, isMobile: toque, reducedMotion: "reduce",
  });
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
    if (toque) {
      await page.goto(new URL("gaussian-splatting/?galeria=piloto&estacao=clara", base).href);
      await page.getByRole("heading", { level: 1, name: "Clara Camarão" }).waitFor();
    } else {
      await page.goto(base.href, { waitUntil: "domcontentloaded" });
      assert.equal(pedidos.some((url) => /\.(sog|radc?)$|\/(spark|three)\.module\.min\.js$/.test(url)), false);
      await page.getByRole("link", { name: "Scans 3D experimentais" }).click();
      await page.waitForURL(new URL("gaussian-splatting/", base).href, { waitUntil: "domcontentloaded" });
      assert.equal(await page.title(), "Scans 3D · Viniverso");
    }
    assert.equal(pedidos.some((url) => /\.(sog|radc?)$|\/(spark|three)\.module\.min\.js$/.test(url)), false);
    if (formato === "sog") await page.getByRole("link", { name: "Usar arquivo SOG (8,4 MB)" }).click();

    const arquivo = formato === "rad" ? "/apartment-lod-0.radc" : "/apartment.sog";
    const respostaScan = page.waitForResponse((resposta) => resposta.url().endsWith(arquivo));
    const abrirScan = page.getByRole("button", { name: "Explorar scan" });
    if (toque) await abrirScan.tap();
    else await abrirScan.click();
    await page.locator("#controles").waitFor({ state: "visible", timeout: 60_000 });
    const resposta = await respostaScan;
    assert.equal(resposta.ok(), true);
    assert.equal(await page.locator("#detalhe").inputValue(), toque ? "leve" : "alto");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const canvas = page.locator("#cena");
    const capturar = (sufixo) => canvas.screenshot({ path: saida && sufixo ? `${saida}/${nome}${sufixo}.png` : undefined });
    // A escultura abre ligada; espere a malha chegar antes de comparar.
    await page.locator("#cena[data-escultura=pronta]").waitFor({ state: "attached", timeout: 60_000 });
    assert.equal(await page.locator("#referencia").isChecked(), true);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const referencia = await capturar("-objeto");
    await page.locator("#referencia").uncheck();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const inicial = await capturar("-scan");
    assert.ok(inicial.length > 25_000, "O canvas deve conter uma imagem detalhada do scan");
    assert.notDeepEqual(referencia, inicial, "A malha precisa aparecer na mesma vista do scan");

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

    const aberturaMs = await page.evaluate(() => Math.round(performance.getEntriesByName("scan:abertura").at(-1).duration));
    assert.ok(aberturaMs > 0);
    assert.deepEqual(await page.evaluate(() => window.violacoesCsp), []);
    assert.deepEqual(erros, []);
    console.log(JSON.stringify({ nome, formato, viewport, densidade, navegador: browser.version(),
      bytesArquivoInicial: Number(resposta.headers()["content-length"]), aberturaMs }));
  } finally {
    await context.close();
  }
}

try {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: software ? 0.5 : 1 });
  try {
    const scan = "**/apartment.sog";
    await page.route(scan, (route) => route.abort());
    await page.goto(new URL("gaussian-splatting/?formato=sog", base).href);
    await page.getByRole("button", { name: "Explorar scan" }).click();
    await page.getByText("O arquivo do scan não carregou.", { exact: false }).waitFor();
    await page.unroute(scan);
    await page.getByRole("button", { name: "Tentar novamente" }).click();
    await page.locator("#controles").waitFor({ state: "visible", timeout: 60_000 });
    console.log("Falha de download, mensagem e nova tentativa verificadas.");

    const cabecalho = "**/apartment-lod.rad";
    await page.route(cabecalho, (route) => route.abort());
    await page.goto(new URL("gaussian-splatting/?galeria=piloto&estacao=clara&formato=rad", base).href);
    await page.getByRole("button", { name: "Explorar scan" }).click();
    await page.getByText("O arquivo do scan não carregou.", { exact: false }).waitFor();
    await page.getByRole("link", { name: "Usar arquivo SOG (8,4 MB)" }).click();
    await page.getByRole("heading", { level: 1, name: "Clara Camarão" }).waitFor();
    assert.equal(new URL(page.url()).searchParams.get("formato"), "sog");
    await page.getByRole("button", { name: "Explorar scan" }).click();
    await page.locator("#controles").waitFor({ state: "visible", timeout: 60_000 });
    console.log("Falha do RAD e recuperação com o SOG preservando a estação verificadas.");

    await page.unroute(cabecalho);
    await page.clock.install();
    const primeiraPagina = "**/apartment-lod-0.radc";
    await page.route(primeiraPagina, (route) => route.abort());
    await page.goto(new URL("gaussian-splatting/", base).href);
    const pedidoPagina = page.waitForRequest((pedido) => pedido.url().endsWith("/apartment-lod-0.radc"));
    await page.getByRole("button", { name: "Explorar scan" }).click();
    await pedidoPagina;
    await page.clock.fastForward(30_000);
    await page.getByText("O scan progressivo demorou para abrir.").waitFor();
    await page.unroute(primeiraPagina);
    await page.getByRole("button", { name: "Tentar novamente" }).click();
    await page.locator("#controles").waitFor({ state: "visible", timeout: 60_000 });
    console.log("Prazo de abertura e nova tentativa do RAD verificados.");
  } finally {
    await page.close();
  }

  const desktop = software ? { width: 800, height: 600 } : { width: 1280, height: 800 };
  await validarVisor({ nome: "desktop", viewport: desktop, toque: false, formato: "sog" });
  await validarVisor({ nome: "movel", viewport: { width: 393, height: 852 }, toque: true, formato: "rad" });
} finally {
  await browser.close();
}
