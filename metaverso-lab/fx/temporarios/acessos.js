import {
  CanvasTexture, Color, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OctahedronGeometry, Raycaster, RingGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry,
  Vector2, Vector3,
} from "three";

const ALCANCE = 2.45;
const ALCANCE_QUADRADO = ALCANCE * ALCANCE;
const ESTACOES = [
  { id: "farol", nome: "Farol de luz", cor: "#ffd881", x: -1.28, z: 0.96, forma: () => new OctahedronGeometry(0.30),
    modos: ["vagalumes-de-trilha", "trama-de-luz", "pulso-atomizado", "constelacao-de-mira", "rastro-fosforescente"] },
  { id: "pedra", nome: "Pedra de movimento", cor: "#c6afff", x: 0.65, z: 1.15, forma: () => new IcosahedronGeometry(0.31),
    modos: ["salto-leve", "arranque-de-cor", "dado-do-acaso", "campo-elastico", "gotas-em-fusao"] },
  { id: "arco", nome: "Arco de formas", cor: "#a1f4d6", x: -3.0, z: 3.45, forma: () => new TorusGeometry(0.29, 0.055, 5, 8),
    modos: ["tunel-de-trama", "grade-reativa", "poligonos-reativos", "globo-de-orientacao"] },
  { id: "prisma", nome: "Prisma de lentes", cor: "#bca8ff", x: 0.85, z: 4.65, forma: () => new OctahedronGeometry(0.34, 1),
    modos: ["ecos-ocultos", "lente-de-vidro", "contraste-de-cena", "janela-cromatica", "sinal-de-luz"] },
];

function identificar(nome, cor) {
  const painel = document.createElement("canvas");
  painel.width = 256;
  painel.height = 64;
  const tinta = painel.getContext("2d");
  tinta.fillStyle = "#1e152cee";
  tinta.beginPath();
  if (tinta.roundRect) tinta.roundRect(4, 9, 248, 46, 17);
  else tinta.rect(4, 9, 248, 46);
  tinta.fill();
  tinta.strokeStyle = cor;
  tinta.lineWidth = 2;
  tinta.stroke();
  tinta.fillStyle = "#fff3dc";
  tinta.font = "600 22px system-ui,sans-serif";
  tinta.textAlign = "center";
  tinta.textBaseline = "middle";
  tinta.fillText(nome, 128, 32, 224);
  const textura = new CanvasTexture(painel);
  textura.colorSpace = SRGBColorSpace;
  const placa = new Sprite(new SpriteMaterial({ map: textura, transparent: true, depthWrite: false }));
  placa.scale.set(1.98, 0.495, 1);
  return placa;
}

function localizar(def, origem, pontoChao, ocupados) {
  for (const [dx, dz] of [[0, 0], [-0.65, 0], [0, 0.65], [0.65, 0], [0, -0.65], [-0.65, 0.65], [-1, 1]]) {
    const ponto = new Vector3(origem.x + def.x + dx, origem.y, origem.z + def.z + dz);
    const y = pontoChao(ponto.x, ponto.y + 2.7, ponto.z, 5.2);
    if (!Number.isFinite(y) || Math.abs(y - ponto.y) > 1.7) continue;
    ponto.y = y;
    if (ocupados.every(outro => Math.hypot(ponto.x - outro.x, ponto.z - outro.z) >= 1.35)) return ponto;
  }
  return null;
}

export function criarAcessos({ cena, camera, jogador, tela, hud, temporarios, origem, pontoChao, visivelDaCamera, estacao, toque }) {
  const postos = [];
  const alvos = [];
  const porObjeto = new Map();
  const placaAlcance = document.createElement("button");
  placaAlcance.type = "button";
  placaAlcance.className = "pilula";
  placaAlcance.id = "acesso-mecanica";
  placaAlcance.hidden = true;
  hud.append(placaAlcance);

  function registrar(def, ponto, raiz, nucleo = null) {
    const placa = identificar(def.nome, def.cor);
    placa.position.copy(ponto);
    placa.position.y += nucleo ? 1.40 : 2.20;
    placa.visible = false;
    cena.add(placa);
    const mira = ponto.clone().add(new Vector3(0, nucleo ? 0.76 : 0.98, 0));
    const posto = {
      id: def.id, nome: def.nome, modos: def.modos, ponto, mira, placa, raiz, nucleo,
      aoAlcance: () => jogador.position.distanceToSquared(ponto) <= ALCANCE_QUADRADO,
    };
    raiz.traverse(objeto => {
      if (!objeto.isMesh) return;
      alvos.push(objeto);
      porObjeto.set(objeto, posto);
    });
    alvos.push(placa);
    porObjeto.set(placa, posto);
    postos.push(posto);
  }

  const usados = estacao ? [estacao.malha.position.clone()] : [];
  const aros = new InstancedMesh(new RingGeometry(0.44, 0.51, 26), new MeshBasicMaterial({
    transparent: true, opacity: 0.70, depthWrite: false, side: DoubleSide, forceSinglePass: true,
  }), ESTACOES.length);
  aros.count = 0;
  aros.visible = false;
  const giroAro = new Matrix4().makeRotationX(-Math.PI / 2);
  for (const def of ESTACOES) {
    const ponto = localizar(def, origem, pontoChao, usados);
    if (!ponto) continue;
    usados.push(ponto);
    const objeto = new Group();
    objeto.name = def.nome;
    objeto.position.copy(ponto);
    const nucleo = new Mesh(def.forma(), new MeshStandardMaterial({
      color: def.cor, emissive: def.cor, emissiveIntensity: 0.40, metalness: 0.2, roughness: 0.32,
    }));
    nucleo.position.y = 0.78;
    aros.setMatrixAt(aros.count, giroAro.setPosition(ponto.x, ponto.y + 0.055, ponto.z));
    aros.setColorAt(aros.count, new Color(def.cor));
    aros.count++;
    objeto.add(nucleo);
    cena.add(objeto);
    objeto.updateMatrixWorld(true);
    registrar(def, ponto, objeto, nucleo);
  }
  cena.add(aros);
  if (estacao) registrar({
    id: "clara", nome: "Clara Camarão", cor: "#ffbdc0",
    modos: [["pecas", "escultura-em-suspensao"], ["pintura", "pintura-efemera"]]
      .filter(([tipo]) => estacao.aceitaTemporario(tipo)).map(([, id]) => id),
  }, estacao.malha.position.clone(), estacao.malha);

  const ray = new Raycaster();
  ray.firstHitOnly = true;
  const uv = new Vector2();
  const projecao = new Vector3();
  const toques = new Map();
  let disponivel = false;
  let proximo = null;
  let proximaMira = 0;

  function escolher() {
    camera.updateMatrixWorld();
    let candidato = null;
    let melhor = Infinity;
    for (const posto of postos) {
      if (!posto.aoAlcance()) continue;
      projecao.copy(posto.mira).project(camera);
      if (projecao.z < -1 || projecao.z > 1 || Math.abs(projecao.x) > 0.95 || Math.abs(projecao.y) > 0.95) continue;
      const peso = projecao.x ** 2 + projecao.y ** 2 + 0.13 * jogador.position.distanceToSquared(posto.ponto);
      if (peso < melhor && visivelDaCamera(posto.mira)) {
        candidato = posto;
        melhor = peso;
      }
    }
    return candidato;
  }

  function apontado(evento) {
    if (!disponivel || temporarios.ativo) return null;
    const rect = tela.getBoundingClientRect();
    uv.set(2 * (evento.clientX - rect.left) / rect.width - 1, 1 - 2 * (evento.clientY - rect.top) / rect.height);
    ray.setFromCamera(uv, camera);
    const candidatos = alvos.filter(objeto => {
      const posto = porObjeto.get(objeto);
      return posto.aoAlcance() && (objeto !== posto.placa || objeto.visible);
    });
    const acerto = ray.intersectObjects(candidatos, false)[0];
    return acerto && visivelDaCamera(acerto.point) ? porObjeto.get(acerto.object) : null;
  }

  function mostrarDica(posto) {
    if (posto === proximo) return;
    proximo = posto;
    placaAlcance.hidden = !posto;
    if (posto) placaAlcance.textContent = (toque ? "Interagir · " : "E · ") + posto.nome;
  }

  function acionarProximo() {
    if (!disponivel || temporarios.ativo) return false;
    const alvo = escolher();
    return alvo ? temporarios.ativarAcesso(alvo) : false;
  }
  placaAlcance.addEventListener("click", acionarProximo);

  return {
    postos: postos.map(({ id, nome, modos, ponto, mira }) => ({ id, nome, modos, ponto: ponto.toArray(), mira: mira.toArray() })),
    get proximo() { return proximo?.id ?? null; },
    acionarProximo,
    mostrar(visivel) {
      disponivel = visivel;
      if (!visivel) {
        mostrarDica(null);
        toques.clear();
        aros.visible = false;
        for (const posto of postos) {
          posto.placa.visible = false;
          if (posto.nucleo) posto.raiz.visible = false;
        }
      }
      proximaMira = 0;
    },
    atualizar(t) {
      let pertoDeUmAro = false;
      for (const posto of postos) {
        const perto = jogador.position.distanceToSquared(posto.ponto);
        posto.placa.visible = perto < (posto.id === "farol" ? 225 : 81);
        if (posto.nucleo) posto.raiz.visible = perto < 225;
        if (posto.nucleo && posto.raiz.visible) {
          pertoDeUmAro = true;
          posto.nucleo.rotation.y = t * 0.75;
          posto.nucleo.position.y = 0.82 + Math.sin(t * 1.9) * 0.07;
          posto.nucleo.material.emissiveIntensity = posto === proximo ? 0.80 : 0.40;
        }
      }
      aros.visible = pertoDeUmAro;
      if (temporarios.ativo) mostrarDica(null);
      else if (t >= proximaMira) {
        mostrarDica(escolher());
        proximaMira = t + 0.07;
      }
    },
    apontarInicio(evento) {
      if (evento.button !== 0) return;
      const alvo = apontado(evento);
      if (alvo) toques.set(evento.pointerId, { alvo, x: evento.clientX, y: evento.clientY, tempo: performance.now() });
    },
    apontarMovimento(evento) {
      const toque = toques.get(evento.pointerId);
      if (toque && Math.hypot(evento.clientX - toque.x, evento.clientY - toque.y) > 10) toques.delete(evento.pointerId);
    },
    apontarFim(evento) {
      const toque = toques.get(evento.pointerId);
      toques.delete(evento.pointerId);
      if (!toque || evento.type !== "pointerup" || performance.now() - toque.tempo > 550) return;
      if (Math.hypot(evento.clientX - toque.x, evento.clientY - toque.y) <= 10 && apontado(evento) === toque.alvo) {
        temporarios.ativarAcesso(toque.alvo);
      }
    },
  };
}
