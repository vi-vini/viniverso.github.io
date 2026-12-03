import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { capturaPly } from "./dados/captura-caixa.mjs";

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
  const context = await browser.newContext({
    viewport: { width: 1280, height: 960 }, deviceScaleFactor: software ? 0.75 : 1,
    acceptDownloads: true, hasTouch: true,
  });
  await context.addInitScript(() => {
    window.pedidosDeMovimento = 0;
    if (window.DeviceOrientationEvent) {
      window.DeviceOrientationEvent.requestPermission = async () => {
        window.pedidosDeMovimento += 1;
        return "denied";
      };
    }
  });
  const pedidos = [];
  const erros = [];
  context.on("request", (pedido) => pedidos.push({ url: new URL(pedido.url()), metodo: pedido.method() }));
  context.on("page", (pagina) => pagina.on("pageerror", (erro) => erros.push(erro.message)));
  const page = await context.newPage();
  await page.goto(new URL("gaussian-splatting/montagem.html", base).href);
  await page.locator("#largura").fill("7.9");
  await page.locator("#largura").press("Tab");
  await page.getByText("Dimensões editadas para a montagem.").waitFor();
  await page.getByText("Estimar a partir de um scan", { exact: true }).click();
  await page.locator("#arquivo-captura").setInputFiles({
    name: "sala-teste.ply", mimeType: "application/octet-stream", buffer: capturaPly(),
  });
  await page.getByText("Caixa estimada a partir", { exact: false }).waitFor();
  assert.ok(await page.getByRole("button", { name: "Baixar caixa GLB" }).isDisabled());
  assert.ok(Number(await page.locator("#largura").inputValue()) > 15.9);
  await page.locator("#medida-real").fill("8");
  await page.getByRole("button", { name: "Aplicar escala" }).click();
  assert.equal(Number(await page.locator("#largura").inputValue()), 8);
  assert.ok(Math.abs(Number(await page.locator("#profundidade").inputValue()) - 6) < 0.035);
  await page.getByRole("button", { name: "Conferir medida" }).click();
  await page.getByText("Use uma medida que ficou fora do ajuste da escala.").waitFor();
  await page.locator("#eixo-referencia").selectOption("profundidade");
  await page.locator("#medida-real").fill("6");
  await page.getByRole("button", { name: "Conferir medida" }).click();
  await page.getByText("Diferença absoluta", { exact: false }).waitFor();

  const respostaModelo = page.waitForResponse((resposta) => resposta.url().endsWith("/modelos/clara-camarao.glb"));
  await page.getByRole("button", { name: "Adicionar Clara Camarão" }).click();
  assert.ok((await respostaModelo).ok());
  await page.waitForFunction(() => document.querySelector("#estado-obras-montagem").hidden);
  await page.locator("#obra-altura").fill("2.2");
  await page.locator("#obra-altura").press("Tab");
  assert.equal(await page.locator("#obra-altura").inputValue(), "2.2");
  const baixando = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar caixa GLB" }).click();
  const download = await baixando;
  assert.equal(download.suggestedFilename(), "galeria-simplificada.glb");
  const glb = await readFile(await download.path());

  if (saida) {
    await mkdir(saida, { recursive: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${saida}/montagem.png`, fullPage: true });
  }
  const links = await Promise.all(["entrada", "outro"].map((id) => page.locator(`#visita-${id}`).getAttribute("href")));
  assert.ok(links.every(Boolean));
  const visita = await context.newPage();
  await visita.setViewportSize({ width: 393, height: 852 });
  const vistas = [];
  for (const [i, link] of links.entries()) {
    await visita.goto(link);
    await visita.getByRole("heading", { name: "Exposição virtual" }).waitFor();
    const ponto = i === 0 ? "Da entrada" : "Do outro lado";
    await visita.getByRole("button", { name: ponto, pressed: true }).waitFor();
    await visita.getByRole("button", { name: "Usar movimento do celular" }).waitFor();
    assert.ok(!(await visita.getByRole("button", { name: "Aplicar escala" }).isVisible()));
    assert.equal(await visita.evaluate(() => window.pedidosDeMovimento), 0);
    await visita.waitForFunction(() => document.querySelector("#estado-obras-montagem").hidden);
    const vista = await visita.locator("#cena-montagem").screenshot({
      path: saida && `${saida}/visita-${i}.png`,
    });
    assert.ok(vista.length > 5_000);
    vistas.push(vista);
  }
  assert.ok(!vistas[0].equals(vistas[1]), "Cada ponto deve mostrar uma perspectiva diferente");
  await visita.getByRole("button", { name: "Usar movimento do celular" }).tap();
  assert.equal(await visita.evaluate(() => window.pedidosDeMovimento), 1);
  const canvas = visita.locator("#cena-montagem");
  await canvas.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await canvas.boundingBox();
  const toque = { x: x + width / 2, y: y + height / 2 };
  const cdp = await context.newCDPSession(visita);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [toque] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ ...toque, x: toque.x + 70 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  assert.notDeepEqual(await canvas.screenshot(), vistas[1], "O toque deve alterar a vista após recusar o movimento");

  await page.locator("#arquivos-obras").setInputFiles({
    name: "caixa.glb", mimeType: "model/gltf-binary", buffer: glb,
  });
  await page.getByText("Os GLBs locais ficam neste dispositivo.", { exact: false }).waitFor();
  await page.waitForFunction(() => document.querySelector("#estado-obras-montagem").hidden);
  assert.ok(pedidos.every(({ url, metodo }) => url.origin === base.origin && metodo === "GET"));
  assert.equal(pedidos.some(({ url }) => /spark|\.(radc?|sog|splat|ply)$/.test(url.pathname)), false);
  assert.deepEqual(erros, []);
  console.log("Medidas digitadas, PLY, calibração, escultura Meshopt, importação e exportação GLB, perspectivas e toque sem baixar splats verificados.");
} finally {
  await browser.close();
}
