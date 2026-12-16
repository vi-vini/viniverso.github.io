"""Laboratório de vegetação — teste de fumaça do laboratório em Chrome headless com GPU por software (SwiftShader).
Serve o repositório, intercepta o CDN do three (entrega do node_modules local), abre a página, coleta erros do
console, executa ações via window.__lab e salva capturas. FPS aqui NÃO vale como desempenho."""
import json, os, sys, time, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

# uso: python3 teste-navegador.py <pasta-de-capturas> <roteiro: basico|especies|script> [#webgpu] [json]
# NODE_MODULES aponta para uma pasta com three (0.170), three184 e three187 (npm:three@...), usada no lugar do CDN.
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
NM = os.environ.get('NODE_MODULES', '/home/claude/build/node_modules')
OUT = sys.argv[1] if len(sys.argv) > 1 else 'capturas'
ROTEIRO = sys.argv[2] if len(sys.argv) > 2 else 'basico'
HASH = sys.argv[3] if len(sys.argv) > 3 else ''
os.makedirs(OUT, exist_ok=True)

class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
Quieto.extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript'}
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quieto, directory=REPO))
srv.daemon_threads = True
porta = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

def cdn(route):
    url = route.request.url
    for v, pasta in (('0.170.0', 'three'), ('0.187.0', 'three187'), ('0.184.0', 'three184')):
        pre = f'https://cdn.jsdelivr.net/npm/three@{v}/'
        if url.startswith(pre):
            caminho = os.path.join(NM, pasta, url[len(pre):].split('?')[0])
            if os.path.exists(caminho):
                return route.fulfill(status=200, path=caminho, headers={'Content-Type': 'text/javascript', 'Access-Control-Allow-Origin': '*'})
    return route.fulfill(status=404, body='bloqueado no teste')

logs = []
with sync_playwright() as pw:
    args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--ignore-gpu-blocklist']
    if HASH == '#webgpu':
        args += ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-webgpu-adapter=swiftshader']
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=args)
    if os.environ.get('MOVEL'):
        ctxm = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True,
            user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
        pg = ctxm.new_page()
        # simula um aparelho sem buffers de cor em ponto flutuante e sem timer de GPU
        pg.add_init_script("{const o = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function(n){ if (/color_buffer_(half_)?float|disjoint_timer/i.test(n)) return null; return o.call(this, n) }}")
    else:
        pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.route('https://cdn.jsdelivr.net/**', cdn)
    pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}'))
    pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
    t0 = time.time()
    pg.goto(f'http://127.0.0.1:{porta}/laboratorio/vegetacao/index.html{HASH}')
    pg.wait_for_function('window.__lab && window.__lab.S.asset', timeout=180000)
    print('carregou em', round(time.time() - t0, 1), 's')
    def espera_asset(prev=None, t=180):
        pg.wait_for_function('(p) => window.__lab.S.asset && window.__lab.S.asset !== p && document.getElementById("estado").style.display !== "block"', arg=prev, timeout=t * 1000)
    def foto(nome):
        pg.wait_for_timeout(1200)
        pg.screenshot(path=f'{OUT}/{nome}.png')
    def hud():
        return pg.evaluate('document.getElementById("medidas").innerText.replace(/\\n/g," | ")')
    foto('01-inicial')
    print('HUD', hud())
    if ROTEIRO == 'especies':
        for gid, esps in json.loads(sys.argv[4]).items():
            for e in esps:
                pg.evaluate('([g,e]) => { window.__ultimo = window.__lab.S.asset; return window.__lab.escolherGerador(g, e) }', [gid, e])
                pg.wait_for_timeout(500)
                pg.wait_for_function('() => document.getElementById("estado").style.display !== "block"', timeout=240000)
                foto(f'esp-{gid}-{e}'.replace(' ', '_'))
                print(gid, e, '→', hud()[:400])
    elif ROTEIRO == 'script':
        for passo in json.loads(sys.argv[4]):
            r = pg.evaluate(passo['js'])
            if passo.get('espera'): pg.wait_for_timeout(passo['espera'])
            pg.wait_for_function('() => document.getElementById("estado").style.display !== "block"', timeout=600000)
            if passo.get('foto'): foto(passo['foto'])
            if passo.get('hud'): print(passo.get('foto', ''), '→', hud()[:600])
            if passo.get('salvar'): open(passo['salvar'], 'w').write(json.dumps(r, ensure_ascii=False, indent=1))
            if r is not None: print('ret', json.dumps(r)[:3000])
    b.close()
erros = [l for l in logs if 'error' in l.lower() or 'pageerror' in l]
print('LOGS', len(logs), 'erros', len(erros))
for l in (erros or logs)[:40]: print(' ', l[:400])
