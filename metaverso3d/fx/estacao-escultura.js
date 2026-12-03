import { Box3, Group, Raycaster, Vector2, Vector3 } from "three";

const ALCANCE = 8;

export async function criarEstacao({ carregador, ponto, tela, camera, hud, chao, criarSeparacao, criarPintura, toque, controlesLivres = true }) {
  const y = chao(ponto.x, ponto.y + 2, ponto.z, 5);
  if (y === null) return null;

  const { scene: obra } = await carregador.loadAsync(new URL("../../modelos/clara-camarao.glb", import.meta.url).href);
  const malhas = [];
  obra.traverse(o => { if (o.isMesh) malhas.push(o); });
  if (!malhas.length) return null;
  // BVH nas peças: o raio da pintura e da seleção cai de ~22 ms (força bruta em 314 mil triângulos) para ~0,1 ms
  if (criarPintura) for (const m of malhas) m.geometry.computeBoundsTree?.();

  const limites = new Box3().setFromObject(obra);
  const tamanho = limites.getSize(new Vector3());
  const centro = limites.getCenter(new Vector3());
  const escala = 1.9 / tamanho.y;
  if (!Number.isFinite(escala)) return null;
  const modelo = new Group();
  modelo.scale.setScalar(escala);
  modelo.position.set(-centro.x * escala, -limites.min.y * escala, -centro.z * escala);
  modelo.add(obra);
  const estacao = new Group();
  estacao.name = "Estação Clara Camarão";
  estacao.position.set(ponto.x, y + 0.04, ponto.z);
  estacao.add(modelo);
  estacao.updateMatrixWorld(true);

  const separacao = criarSeparacao?.(modelo, malhas);
  const pintura = criarPintura?.(toque ? 96 : 256); // pontos por peça (a versão por decalques aguentava 24/48 marcas no total)
  pintura?.preparar(malhas);
  const painel = document.createElement("div");
  painel.className = "controles-escultura";
  painel.hidden = true;
  painel.setAttribute("role", "group");
  painel.setAttribute("aria-label", "Clara Camarão");
  hud.append(painel);

  function botao(texto, acao) {
    const elemento = document.createElement("button");
    elemento.type = "button";
    elemento.className = "pilula";
    elemento.textContent = texto;
    elemento.addEventListener("click", acao);
    painel.append(elemento);
    return elemento;
  }

  let ponteiro = null;
  let pintando = false;
  let temporario = null;
  const separar = separacao && botao("Separar peças", () => definirSeparacao(!separacao.aberta));
  separar?.setAttribute("aria-pressed", "false");
  const pintar = pintura && botao("Pintar", () => definirPintura(!pintando));
  pintar?.setAttribute("aria-pressed", "false");
  if (!controlesLivres) {
    if (separar) separar.hidden = true;
    if (pintar) pintar.hidden = true;
  }
  const limpar = pintura && botao("Limpar pintura", () => { pintura.limpar(); limpar.hidden = true; });
  if (limpar) limpar.hidden = true;

  function definirSeparacao(aberta) {
    separacao.definir(aberta);
    separar.textContent = aberta ? "Recompor peças" : "Separar peças";
    separar.setAttribute("aria-pressed", String(aberta));
  }

  function definirPintura(valor) {
    pintando = valor;
    ponteiro = null;
    if (pintar) {
      pintar.textContent = valor ? "Encerrar pintura" : "Pintar";
      pintar.setAttribute("aria-pressed", String(valor));
    }
  }

  const uv = new Vector2();
  const raio = new Raycaster();
  raio.firstHitOnly = true;
  function acertar(evento) {
    const ret = tela.getBoundingClientRect();
    uv.set(2 * (evento.clientX - ret.left) / ret.width - 1, 1 - 2 * (evento.clientY - ret.top) / ret.height);
    raio.setFromCamera(uv, camera);
    return raio.intersectObjects(malhas, false)[0];
  }

  function carimbar(alvo) {
    if (!alvo) return;
    pintura.pintar(alvo);
    limpar.hidden = pintura.quantidade === 0;
  }

  return {
    malha: estacao,
    aceitaTemporario(tipo) { return tipo === "pecas" ? !!separacao : !!pintura; },
    iniciarTemporario(tipo) {
      temporario = tipo;
      if (tipo === "pecas") {
        const anterior = separacao.aberta;
        separar.disabled = true;
        definirSeparacao(true);
        return () => {
          temporario = null;
          separar.disabled = false;
          definirSeparacao(anterior);
        };
      }
      const anterior = pintando;
      const restaurar = pintura.suspender();
      pintar.disabled = true;
      limpar.hidden = true;
      definirPintura(true);
      return () => {
        temporario = null;
        pintar.disabled = false;
        restaurar();
        limpar.hidden = pintura.quantidade === 0;
        definirPintura(anterior);
      };
    },
    iniciarPonteiro(evento) {
      if (!pintando || painel.hidden || ponteiro !== null || evento.button !== 0) return false;
      const alvo = acertar(evento);
      if (!alvo) return false;
      ponteiro = evento.pointerId;
      pintura.comecarTraco();
      carimbar(alvo);
      return true;
    },
    moverPonteiro(evento) {
      if (evento.pointerId !== ponteiro) return false;
      carimbar(acertar(evento));
      return true;
    },
    soltarPonteiro(evento) {
      if (evento.pointerId === ponteiro) ponteiro = null;
    },
    atualizar(dt, pes) {
      const perto = pes && pes.distanceToSquared(estacao.position) < ALCANCE * ALCANCE;
      if (!perto && !painel.hidden) {
        ponteiro = null;
        if (temporario !== "pintura") definirPintura(false);
        if (separacao?.aberta && temporario !== "pecas") definirSeparacao(false);
      }
      painel.hidden = !perto || !(controlesLivres || temporario === "pintura");
      separacao?.atualizar(dt);
    },
  };
}
