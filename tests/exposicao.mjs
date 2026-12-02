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
    assert.equal(await page.getByRole("link", { name: "Ver galeria" }).getAttribute("href"), "#galeria");
    assert.ok(await page.getByRole("button", { name: "Explorar scan" }).isVisible());
    assert.equal(await page.evaluate(() => window.pedidosDeSensor), 0);
    assert.equal(pedidos.some((url) => /apartment\.sog|spark\.module|\/modelos\//.test(url)), false);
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
  assert.equal(new URL(page.url()).hash, "#galeria");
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
