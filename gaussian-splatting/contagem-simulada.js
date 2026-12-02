import { zonaDoPonto } from "./geometria-sala.js";

export function criarContagemSimulada(zonas) {
  const visitas = new Map(zonas.map(({ id }) => [id, 0]));
  const passagens = new Map();
  let sessao;

  function iniciar({ autorizado, tipo }) {
    encerrar();
    if (!autorizado || tipo !== "presencial-simulada") return null;
    sessao = { id: Symbol(), ultimaZona: null, continuidade: false };
    return sessao.id;
  }

  function registrar(id, ponto) {
    if (!sessao || sessao.id !== id) return null;
    const [x, z] = ponto ?? [];
    const zona = Number.isFinite(x) && Number.isFinite(z) ? zonaDoPonto(zonas, x, z) : undefined;
    if (!zona) {
      sessao.continuidade = false;
      return { zona: null, mudou: false };
    }

    const origem = sessao.ultimaZona;
    const mudou = origem !== zona.id;
    if (mudou) {
      visitas.set(zona.id, visitas.get(zona.id) + 1);
      if (sessao.continuidade) {
        const chave = `${origem}/${zona.id}`;
        const anterior = passagens.get(chave)?.total ?? 0;
        passagens.set(chave, { origem, destino: zona.id, total: anterior + 1 });
      }
    }
    sessao.ultimaZona = zona.id;
    sessao.continuidade = true;
    return { zona, mudou };
  }

  function encerrar() {
    sessao = undefined;
  }

  function limpar() {
    encerrar();
    for (const id of visitas.keys()) visitas.set(id, 0);
    passagens.clear();
  }

  function resumo() {
    return { visitas: new Map(visitas), passagens: Array.from(passagens.values(), (passagem) => ({ ...passagem })) };
  }

  return { iniciar, registrar, encerrar, limpar, resumo };
}
