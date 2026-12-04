// Mede o Metaverso V de ponta a ponta num Chromium sem tela: abertura -> escolha -> Jogar -> galeria ->
// personagem na sala -> alguns segundos de jogo. Registra memória por fase, tempo até o personagem
// aparecer, áudio decodificado, quadros por segundo e os avisos do Unity. É a medição do loop de
// aperfeiçoamento (ferramentas/loop.py), mas roda sozinha também.
//
//   node medir.mjs --url http://127.0.0.1:3010/metaverso/novo.html --rotulo teste [--celular]
//        [--paisagem] [--chromium /caminho/chrome] [--three-local /pasta/node_modules/three] [--fontes /pasta] [--saida /tmp]
//
// No Linux a memória vem do /proc (RSS do renderer e da GPU e o pico VmHWM). O Chromium sem placa de vídeo
// (SwiftShader) não lê ASTC, então nele o Unity descomprime as texturas do celular: os números de GPU
// ficam piores que num iPhone, e o de quadros por segundo serve só para comparar uma versão com outra.
import { chromium } from "playwright";
import { execSync } from "child_process";
import fs from "fs";

const arg = (n, padrao) => { const i = process.argv.indexOf("--" + n); return i < 0 ? padrao : (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true); };
const URL_ = arg("url", "http://127.0.0.1:3010/metaverso/novo.html");
const ROTULO = arg("rotulo", "medida");
const CELULAR = !!arg("celular", false);
const PAISAGEM = !!arg("paisagem", false); // celular deitado (o jogo é 16:9; em pé aparece o aviso para girar)
const SAIDA = arg("saida", "/tmp");
const THREE = arg("three-local", null);
const FONTES = arg("fontes", null);
const CHROMIUM = arg("chromium", null);

const b = await chromium.launch({
  executablePath: CHROMIUM || undefined,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"],
});
const ctx = await b.newContext(CELULAR
  ? { viewport: PAISAGEM ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" }
  : { viewport: { width: 1280, height: 760 } });
const p = await ctx.newPage();
const logs = [];
p.on("console", (m) => logs.push({ t: Date.now(), tipo: m.type(), texto: m.text().slice(0, 300) }));
p.on("pageerror", (e) => logs.push({ t: Date.now(), tipo: "pageerror", texto: e.message }));
if (THREE) await p.route("https://cdn.jsdelivr.net/npm/**", async (r) => {
  const m = new URL(r.request().url()).pathname.match(/^\/npm\/three@[^/]+\/(.*)$/);
  const arq = m && THREE + "/" + m[1];
  return arq && fs.existsSync(arq) ? r.fulfill({ path: arq, contentType: "text/javascript" }) : r.fulfill({ status: 404, body: "" });
});
if (FONTES) {
  await p.route("https://fonts.googleapis.com/**", (r) => r.fulfill({ status: 200, contentType: "text/css", path: FONTES + "/teste.css" }));
  await p.route("https://fonts.gstatic.com/teste/**", (r) => r.fulfill({ status: 200, contentType: "font/woff2", path: FONTES + "/" + new URL(r.request().url()).pathname.split("/").pop() }));
}
const cdp = await ctx.newCDPSession(p);
await cdp.send("Performance.enable");

function processos() {
  let rend = 0, gpu = 0, pico = 0;
  try {
    for (const l of execSync("ps -eo pid,rss,args").toString().split("\n")) {
      if (!/chrom/.test(l)) continue;
      const [pid, kb] = l.trim().split(/\s+/);
      if (l.includes("--type=renderer")) {
        rend += +kb;
        try { const h = fs.readFileSync(`/proc/${pid}/status`, "utf8").match(/VmHWM:\s+(\d+)/); if (h) pico = Math.max(pico, +h[1]); } catch (e) {}
      }
      if (l.includes("--type=gpu-process")) gpu += +kb;
    }
  } catch (e) {}
  return { rendMB: rend / 1024, gpuMB: gpu / 1024, picoRendMB: pico / 1024 };
}
let fase = "abertura";
const t0 = Date.now(), amostras = [], picos = {};
const relogio = setInterval(async () => {
  try {
    const pr = processos();
    const heap = await p.evaluate(() => { try { return window.metaversoUnity.instancia.Module.HEAP8.buffer.byteLength / 1048576; } catch (e) { return 0; } });
    const a = { s: (Date.now() - t0) / 1000, fase, ...pr, heapUnityMB: heap };
    amostras.push(a);
    const pk = (picos[fase] ||= {});
    for (const k of ["rendMB", "gpuMB", "picoRendMB", "heapUnityMB"]) pk[k] = Math.max(pk[k] || 0, a[k]);
  } catch (e) {}
}, 700);
const marcos = {};
const marcar = (n) => { marcos[n] = (Date.now() - t0) / 1000; };

await p.goto(URL_);
await p.waitForFunction(() => !!window.__abertura, null, { timeout: 180000 });
marcar("abertura_pronta");
await p.evaluate(() => window.__abertura.comecar());           // pula a intro
await p.waitForFunction(() => window.__abertura.estado === "inicio", null, { timeout: 60000 }).catch(() => {});
await p.evaluate(() => window.__abertura.comecar());           // toque para começar
await p.waitForTimeout(1200);
await p.evaluate(() => window.__abertura.escolher(1));
await p.waitForTimeout(800);
await p.evaluate(() => window.__abertura.confirmarPersonagem());
fase = "menu";
await p.waitForFunction(() => window.__mundoBaixado >= 0.999 || !!window.metaversoUnity.instancia, null, { timeout: 600000 });
marcar("mundo_baixado");
await p.waitForTimeout(3000);
fase = "entrando";
marcar("jogar");
await p.evaluate(() => window.__abertura.acionar("jogar"));
await p.waitForFunction(() => !document.getElementById("abertura"), null, { timeout: 300000, polling: 500 });
marcar("galeria_visivel");
fase = "galeria";
const naSala = logs.some((l) => /Growth Tree state loaded/.test(l.texto));
await p.waitForTimeout(12000);
const fps = await p.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); const f = () => { n++; if (performance.now() - t < 5000) requestAnimationFrame(f); else ok(n / ((performance.now() - t) / 1000)); }; requestAnimationFrame(f); }));
const audio = await p.evaluate(() => window.__metaversoSom && window.__metaversoSom.decodificados);
await p.screenshot({ path: `${SAIDA}/medida-${ROTULO}.png` });
clearInterval(relogio);
const tipos = {};
for (const l of logs) tipos[l.tipo] = (tipos[l.tipo] || 0) + 1;
const resultado = {
  rotulo: ROTULO, url: URL_, celular: CELULAR, quando: new Date().toISOString(),
  marcos, naSala, fpsPagina: Math.round(fps * 10) / 10, audioDecodificado: audio, picos,
  avisos: tipos,
  notaveis: logs.filter((l) => /error|not found|couldn't be loaded|Exception|pageerror|desconectado/i.test(l.tipo + " " + l.texto)).map((l) => l.texto).slice(0, 30),
  amostras,
};
fs.writeFileSync(`${SAIDA}/medida-${ROTULO}.json`, JSON.stringify(resultado, null, 1));
console.log(JSON.stringify({ rotulo: ROTULO, marcos, naSala, fpsPagina: resultado.fpsPagina, audio, picos, avisos: tipos }, null, 1));
await b.close();
