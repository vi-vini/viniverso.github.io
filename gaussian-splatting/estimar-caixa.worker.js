import { lerCaptura } from "./ler-captura.js";
import { estimarCaixa } from "./estimar-caixa.js";

self.addEventListener("message", async ({ data: { arquivo, vertical } }) => {
  try {
    const pontos = await lerCaptura(arquivo);
    self.postMessage({ caixa: estimarCaixa(pontos, vertical) });
  } catch (erro) {
    self.postMessage({ erro: erro.message });
  }
});
