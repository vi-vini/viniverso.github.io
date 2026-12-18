// Worker do cajueiro: gera fora da thread da página e devolve os buffers por transferência.
import { gerarCajueiro, transferiveis } from './cajueiro.js';
self.onmessage = (ev) => {
  const { id, ajustes } = ev.data;
  try { const a = gerarCajueiro(ajustes); self.postMessage({ id, ok: true, asset: a }, transferiveis(a)); }
  catch (e) { self.postMessage({ id, ok: false, erro: String(e && e.stack || e) }); }
};
