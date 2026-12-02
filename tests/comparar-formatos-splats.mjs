// Execute com Playwright e a raiz do repositório servida. Consulte APERFEICOAMENTO.md.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { setTimeout as esperar } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const { chromium } = process.env.PLAYWRIGHT_MODULE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
  : await import("playwright");
const base = new URL("gaussian-splatting/", process.env.SCAN_BASE_URL || "http://127.0.0.1:3000/");
const saida = process.env.SCAN_RESULTADOS;
const repeticoes = Number(process.env.SCAN_REPETICOES ?? 3);
const software = process.env.SCAN_SOFTWARE_GL === "1";
const viewport = { width: 393, height: 852 };
const densidade = software ? 0.5 : 1;
const perfilRede = {
  offline: false,
  latency: 80,
  downloadThroughput: 25_000_000 / 8,
  uploadThroughput: 10_000_000 / 8,
};
const eScan = (url) => /\.(radc?|sog)$/.test(new URL(url).pathname);

assert.ok(Number.isSafeInteger(repeticoes) && repeticoes > 0);
if (saida) await mkdir(saida, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE,
  args: software ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [],
});

async function medir(formato, rodada) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: densidade, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(60_000);
    const erros = [];
    page.on("pageerror", (erro) => erros.push(erro.message));
    // O Playwright observa também o download que o Spark inicia dentro do worker.
    const sogConcluido = formato === "sog"
      ? context.waitForEvent("requestfinished", (pedido) => pedido.url().endsWith(".sog"))
      : null;
    const cdp = await context.newCDPSession(page);
    const pedidos = new Map();
    let origemRelogio;
    let atividadeScan = 0;

    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", perfilRede);
    cdp.on("Network.requestWillBeSent", ({ requestId, request, timestamp, wallTime }) => {
      origemRelogio ??= wallTime - timestamp;
      if (eScan(request.url)) {
        pedidos.set(requestId, { url: request.url, pacotes: [] });
        atividadeScan = Date.now();
      }
    });
    cdp.on("Network.dataReceived", ({ requestId, timestamp, dataLength }) => {
      pedidos.get(requestId)?.pacotes.push({ instante: 1_000 * (origemRelogio + timestamp), bytes: dataLength });
    });
    cdp.on("Network.responseReceived", ({ requestId, response }) => {
      const pedido = pedidos.get(requestId);
      if (pedido) pedido.status = response.status;
    });
    function concluir({ requestId }) {
      const pedido = pedidos.get(requestId);
      if (!pedido) return;
      pedido.concluido = true;
      atividadeScan = Date.now();
    }
    cdp.on("Network.loadingFinished", concluir);
    cdp.on("Network.loadingFailed", concluir);

    const endereco = new URL(base);
    endereco.searchParams.set("formato", formato);
    await page.goto(endereco.href, { waitUntil: "networkidle" });
    assert.equal(pedidos.size, 0);
    await page.getByRole("button", { name: "Explorar scan" }).tap();
    await page.locator("#controles").waitFor();
    const abertura = await page.evaluate(() => ({
      instantePrimeiro: performance.timeOrigin + performance.getEntriesByName("scan:primeiro-frame").at(-1).startTime,
      aberturaMs: performance.getEntriesByName("scan:abertura").at(-1).duration,
    }));
    const cena = page.locator("#cena");
    async function estabilizar() {
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const inicio = Date.now();
      while (Date.now() - Math.max(atividadeScan, inicio) < 500 ||
        [...pedidos.values()].some(({ concluido }) => !concluido)) {
        assert.ok(Date.now() - inicio < 30_000, "Os downloads do scan precisam estabilizar");
        await esperar(100);
      }
    }
    await estabilizar();
    if (saida && rodada === 1) await cena.screenshot({ path: `${saida}/${formato}-inicio.png` });

    const percurso = await cena.evaluate(async (canvas) => {
      // Mesmos 12 passos nos mesmos instantes, com giro para os dois lados.
      const teclas = [
        "ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft",
        "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowRight", "ArrowRight", "ArrowRight",
      ];
      const amostras = [];
      let passo = 0;
      let inicio;
      await new Promise((resolve) => {
        function amostrar(agora) {
          inicio ??= agora;
          amostras.push(agora);
          const decorrido = agora - inicio;
          while (passo < teclas.length && decorrido >= passo * 300) {
            canvas.dispatchEvent(new KeyboardEvent("keydown", { key: teclas[passo++], shiftKey: true }));
          }
          if (decorrido < 4_000) requestAnimationFrame(amostrar);
          else resolve();
        }
        requestAnimationFrame(amostrar);
      });
      const intervalos = amostras.slice(1).map((fim, i) => fim - amostras[i]).sort((a, b) => a - b);
      const gl = canvas.getContext("webgl2");
      const debug = gl.getExtension("WEBGL_debug_renderer_info");
      return {
        gpu: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
        quadros: intervalos.length,
        p95Ms: intervalos.length >= 20 ? intervalos[Math.ceil(0.95 * intervalos.length) - 1] : null,
        maiorIntervaloMs: intervalos.at(-1),
      };
    });

    await estabilizar();
    assert.deepEqual(erros, []);
    const arquivos = [...pedidos.values()];
    let bytesAtePrimeiro;
    let bytesDuranteEnsaio;
    let arquivosBaixados;
    if (sogConcluido) {
      const pedido = await sogConcluido;
      const resposta = await pedido.response();
      assert.equal(resposta.status(), 200);
      const { startTime, responseStart, responseEnd } = pedido.timing();
      assert.ok(startTime + responseEnd <= abertura.instantePrimeiro);
      assert.ok(responseEnd - responseStart >= 2_000, "A limitação de rede deve atingir também o worker");
      bytesAtePrimeiro = Number(resposta.headers()["content-length"]);
      assert.equal(bytesAtePrimeiro, 8_379_050);
      bytesDuranteEnsaio = bytesAtePrimeiro;
      arquivosBaixados = 1;
    } else {
      assert.ok(arquivos.some(({ url }) => url.endsWith(".radc")));
      assert.ok(arquivos.every(({ status, concluido }) => (status === 200 || status === 206) && concluido));
      const pacotes = arquivos.flatMap((pedido) => pedido.pacotes);
      bytesAtePrimeiro = pacotes.filter(({ instante }) => instante <= abertura.instantePrimeiro)
        .reduce((soma, { bytes }) => soma + bytes, 0);
      bytesDuranteEnsaio = pacotes.reduce((soma, { bytes }) => soma + bytes, 0);
      assert.ok(bytesAtePrimeiro > 0 && bytesAtePrimeiro <= bytesDuranteEnsaio);
      arquivosBaixados = arquivos.length;
    }

    if (saida && rodada === 1) {
      await cena.focus();
      for (let passo = 0; passo < 3; passo += 1) await cena.press("Shift+ArrowRight");
      await estabilizar();
      await cena.screenshot({ path: `${saida}/${formato}-direita.png` });
      await page.getByRole("button", { name: "Voltar ao início" }).tap();
      for (let passo = 0; passo < 3; passo += 1) await cena.press("Shift+ArrowLeft");
      await estabilizar();
      await cena.screenshot({ path: `${saida}/${formato}-esquerda.png` });
    }
    return {
      formato, rodada, navegador: browser.version(), viewport, densidade, perfilRede,
      aberturaMs: Math.round(abertura.aberturaMs), bytesAtePrimeiro, bytesDuranteEnsaio,
      arquivos: arquivosBaixados, ...percurso,
    };
  } finally {
    await context.close();
  }
}

try {
  for (let rodada = 1; rodada <= repeticoes; rodada += 1) {
    const formatos = rodada % 2 ? ["sog", "rad"] : ["rad", "sog"];
    for (const formato of formatos) console.log(JSON.stringify(await medir(formato, rodada)));
  }
} finally {
  await browser.close();
}
