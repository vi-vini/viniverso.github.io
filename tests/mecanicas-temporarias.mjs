const quadro = () => new Promise(resolve => requestAnimationFrame(resolve));

function testarMiraDosEcos(tela, temporarios) {
  const borda = document.querySelector(".borda-ecos");
  if (!borda) throw new Error("A lente dos Ecos ocultos precisa de um aro visível.");
  const { left, top, width, height } = tela.getBoundingClientRect();
  const toque = matchMedia("(hover: none), (pointer: coarse)").matches;
  const clientX = Math.round(left + width * 0.76);
  const clientY = Math.round(top + height * 0.30);
  tela.dispatchEvent(new PointerEvent("pointermove", { clientX, clientY, pointerType: toque ? "touch" : "mouse" }));
  temporarios.atualizar(0);

  const aro = borda.getBoundingClientRect();
  const x = toque ? left + width / 2 : clientX;
  const y = toque ? top + height / 2 : clientY;
  if (Math.hypot(aro.left + aro.width / 2 - x, aro.top + aro.height / 2 - y) > 1) {
    throw new Error("O aro dos Ecos ocultos saiu da posição da lente.");
  }
  if (matchMedia("(orientation: landscape) and (max-height: 500px) and (pointer: coarse)").matches) {
    const painel = document.querySelector("#temporarios-painel").getBoundingClientRect();
    if (painel.left < x && x < painel.right && painel.top < y && y < painel.bottom) {
      throw new Error("O painel de mecânicas cobre o centro da lente no toque.");
    }
  }
}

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
      if (def.id === "ecos-ocultos") testarMiraDosEcos(jogo.r.domElement, temporarios);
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
