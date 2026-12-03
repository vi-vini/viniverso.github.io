const quadro = () => new Promise(resolve => requestAnimationFrame(resolve));

export async function testarMecanicasTemporarias(jogo = window.jogo) {
  const temporarios = jogo?.temporarios;
  if (!temporarios || jogo.estado !== "jogo" || document.hidden) {
    throw new Error("Abra o laboratório de mecânicas temporárias e mantenha a cena visível.");
  }
  if (temporarios.ativo) throw new Error("Encerre a mecânica em andamento antes de iniciar a bancada.");

  const modos = new Set(temporarios.catalogo.map(def => def.id));
  const acessos = jogo.acessos?.postos.flatMap(posto => posto.modos) ?? [];
  if (acessos.length !== modos.size || new Set(acessos).size !== modos.size || acessos.some(id => !modos.has(id))) {
    throw new Error("Cada modo disponível deve ter um ponto de acesso no cenário.");
  }

  const escolha = document.querySelector("#temporarios-escolha");
  const anterior = escolha.value;
  const filtro = jogo.r.domElement.style.filter;
  const rodadas = [];
  try {
    for (const def of temporarios.catalogo) {
      if (!temporarios.ativar(def.id)) throw new Error("Falha ao ativar " + def.id);
      await quadro();
      await quadro();
      const grupo = temporarios.grupoAtivo;
      if (temporarios.ativo !== def.id || grupo?.parent !== jogo.cena) {
        throw new Error("Sessão inválida para " + def.id);
      }
      temporarios.encerrar();
      if (temporarios.ativo || grupo.parent || grupo.children.length || jogo.r.domElement.style.filter !== filtro
        || document.querySelector(".borda-ecos")) {
        throw new Error("Falha na limpeza de " + def.id);
      }
      rodadas.push({ id: def.id, duracao: def.duracao });
    }
  } finally {
    temporarios.encerrar();
    escolha.value = anterior;
    escolha.dispatchEvent(new Event("change"));
  }
  return rodadas;
}
