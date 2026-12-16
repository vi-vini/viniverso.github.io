// Medição: tempo de quadro (entre callbacks de rAF), tempo de CPU do quadro (atualização + submissão), tempo de GPU
// (EXT_disjoint_timer_query_webgl2, quando o navegador expõe), chamadas de desenho, triângulos e memória.
// Nada aqui inventa número: o que o navegador não informa fica como null e aparece como "—".

export function percentil(a, p) { if (!a.length) return null; const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * (b.length - 1) + 0.5))]; }
export const media = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);

export class Medidor {
  constructor(renderer, webgpu) {
    this.r = renderer; this.webgpu = webgpu; this.janela = 240; this.qt = []; this.cpu = []; this.gpu = []; this.ultimo = null;
    this.gl = !webgpu ? renderer.getContext() : null;
    this.ext = this.gl ? this.gl.getExtension('EXT_disjoint_timer_query_webgl2') : null;
    this.consultas = [];
  }
  inicioQuadro(agora) { if (this.ultimo != null) this.empurrar(this.qt, agora - this.ultimo); this.ultimo = agora; this.t0 = performance.now(); }
  inicioGPU() { if (!this.ext || this.ativa) return; const q = this.gl.createQuery(); this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q); this.ativa = q; }
  fimGPU() {
    if (this.ativa) { this.gl.endQuery(this.ext.TIME_ELAPSED_EXT); this.consultas.push(this.ativa); this.ativa = null; }
    if (!this.ext) return;
    const disjunto = this.gl.getParameter(this.ext.GPU_DISJOINT_EXT);
    while (this.consultas.length) {
      const q = this.consultas[0];
      if (!this.gl.getQueryParameter(q, this.gl.QUERY_RESULT_AVAILABLE)) break;
      const ns = this.gl.getQueryParameter(q, this.gl.QUERY_RESULT);
      if (!disjunto) this.empurrar(this.gpu, ns / 1e6);
      this.gl.deleteQuery(q); this.consultas.shift();
    }
  }
  fimQuadro() { this.empurrar(this.cpu, performance.now() - this.t0); }
  empurrar(a, v) { a.push(v); if (a.length > this.janela) a.shift(); }
  zerar() { this.qt = []; this.cpu = []; this.gpu = []; this.ultimo = null; }
  resumo() {
    const info = this.r.info, mem = performance.memory;
    return {
      fps: this.qt.length ? 1000 / media(this.qt) : null, p50: percentil(this.qt, 0.5), p95: percentil(this.qt, 0.95), p99: percentil(this.qt, 0.99),
      cpu: media(this.cpu), cpuP95: percentil(this.cpu, 0.95), gpu: this.gpu.length ? media(this.gpu) : null, gpuP95: percentil(this.gpu, 0.95),
      chamadas: (this.webgpu ? info.render?.drawCalls : info.render?.calls) ?? null, triangulos: info.render?.triangles ?? null,
      geometrias: info.memory?.geometries ?? null, texturas: info.memory?.textures ?? null,
      heapMB: mem ? mem.usedJSHeapSize / 1048576 : null, amostras: this.qt.length,
    };
  }
}

export function infoDispositivo(estado) {
  const nav = navigator, ua = nav.userAgent;
  const movel = /Android|iPhone|iPad|Mobile/i.test(ua) || (nav.maxTouchPoints > 1 && /Macintosh/.test(ua));
  let maxTex = null, ext = [];
  try { if (!estado.webgpu) { const gl = estado.renderer.getContext(); maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE); ext = gl.getSupportedExtensions() || []; } } catch {}
  return {
    motor: estado.motor, gpu: estado.gpu(), movel, nucleos: nav.hardwareConcurrency || null, memoriaGB: nav.deviceMemory || null, dpr: devicePixelRatio,
    tela: `${screen.width}×${screen.height}`, maxTextura: maxTex, timerGPU: ext.includes('EXT_disjoint_timer_query_webgl2'), ua,
    webgpuDisponivel: !!nav.gpu,
  };
}

/** Indica se a GPU é emulada por software (SwiftShader/llvmpipe): aí FPS e tempo de GPU não valem como desempenho. */
export const gpuDeSoftware = nome => /swiftshader|llvmpipe|software|basic render/i.test(nome || '');
