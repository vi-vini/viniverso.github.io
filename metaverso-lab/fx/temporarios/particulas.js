import * as THREE from "three";

function pontos(grupo, quantidade, cor, tamanho) {
  const posicoes = new Float32Array(3 * quantidade);
  const geometria = new THREE.BufferGeometry();
  const atributo = new THREE.BufferAttribute(posicoes, 3).setUsage(THREE.DynamicDrawUsage);
  geometria.setAttribute("position", atributo);
  const material = new THREE.PointsMaterial({ color: cor, size: tamanho, transparent: true, depthWrite: false });
  const malha = new THREE.Points(geometria, material);
  malha.frustumCulled = false;
  grupo.add(malha);
  return { posicoes, geometria, atributo, material };
}

function trilha(linha) {
  return ({ grupo, jogador, toque }) => {
    const maximo = toque ? 70 : 120;
    const p = pontos(grupo, maximo, linha ? 0x89ffd3 : 0xbc94ff, 0.16);
    if (linha) {
      const contorno = new THREE.Line(p.geometria, new THREE.LineBasicMaterial({ color: 0x89ffd3, transparent: true, depthWrite: false }));
      contorno.frustumCulled = false;
      grupo.add(contorno);
    }
    const fim = jogador.position.clone();
    let n = 0;
    return {
      atualizar({ progresso }) {
        const pes = jogador.position;
        if (n === 0 || fim.distanceToSquared(pes) > 0.045) {
          if (n === maximo) p.posicoes.copyWithin(0, 3);
          else n++;
          p.atributo.setXYZ(n - 1, pes.x, pes.y + 0.22, pes.z);
          p.atributo.needsUpdate = true;
          p.geometria.setDrawRange(0, n);
          fim.copy(pes);
        }
        const opacidade = Math.min(1, (1 - progresso) * 5);
        p.material.opacity = opacidade;
        if (linha) grupo.children[1].material.opacity = opacidade * 0.8;
      },
    };
  };
}

function coletar({ grupo, jogador, pontoChao, toque, registrarAcerto }) {
  const total = toque ? 10 : 15;
  const p = pontos(grupo, total, 0xf4ff84, 0.32);
  const centro = jogador.position.clone();
  const lista = Array.from({ length: total }, (_, i) => {
    const a = i * 2.39996, d = 1.5 + i % 4;
    const x = centro.x + Math.cos(a) * d, z = centro.z + Math.sin(a) * d;
    return { x, z, y: pontoChao(x, centro.y + 2.6, z, 5) ?? centro.y, a, recolhido: false };
  });
  return {
    atualizar({ tempo }) {
      let i = 0;
      for (const dado of lista) {
        if (dado.recolhido) continue;
        const x = dado.x + 0.22 * Math.sin(dado.a + tempo * 1.8);
        const z = dado.z + 0.22 * Math.cos(dado.a + tempo);
        const y = dado.y + 0.74 + 0.2 * Math.sin(tempo * 4 + dado.a);
        const pes = jogador.position;
        if (Math.abs(y - pes.y - 0.72) < 0.85 && Math.hypot(x - pes.x, z - pes.z) < 0.68) {
          dado.recolhido = true;
          registrarAcerto();
        } else p.atributo.setXYZ(i++, x, y, z);
      }
      p.geometria.setDrawRange(0, i);
      p.atributo.needsUpdate = true;
    },
  };
}

function atomizar({ grupo, jogador, camera, toque, registrarAcerto }) {
  const n = toque ? 140 : 280;
  const p = pontos(grupo, n, 0xb7a3ff, 0.095);
  const frente = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  const centro = jogador.position.clone().addScaledVector(frente, 2.2).add(new THREE.Vector3(0, 1.1, 0));
  let disparo = null;
  return {
    atualizar({ tempo }) {
      if (disparo === null && jogador.position.distanceToSquared(centro) < 2.4) {
        disparo = tempo;
        registrarAcerto();
      }
      const onda = disparo === null ? 0 : Math.sin(Math.min(1, (tempo - disparo) / 2.6) * Math.PI);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + tempo * 0.55, b = i * 1.73;
        const raio = 0.74 + Math.cos(b) * 0.21 + onda * (0.6 + i % 5 * 0.17);
        p.atributo.setXYZ(i,
          centro.x + Math.cos(a) * raio,
          centro.y + Math.sin(b) * (0.22 + onda * 1.4),
          centro.z + Math.sin(a) * raio);
      }
      p.atributo.needsUpdate = true;
      p.material.opacity = 0.95 - onda * 0.45;
    },
  };
}

function estrelas({ grupo, camera, jogador, toque, registrarAcerto }) {
  const n = toque ? 9 : 14;
  const p = pontos(grupo, n, 0xffd58a, 0.19);
  const line = pontos(grupo, n, 0xffba4a, 0.1);
  line.material.visible = false;
  const segmentos = new THREE.Line(line.geometria, new THREE.LineBasicMaterial({ color: 0xffba4a, transparent: true, opacity: 0.8 }));
  segmentos.frustumCulled = false;
  grupo.add(segmentos);
  const centro = jogador.position.clone().addScaledVector(camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize(), 3.3);
  const direita = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
  const projetado = new THREE.Vector3();
  const lista = Array.from({ length: n }, (_, i) => centro.clone()
    .addScaledVector(direita, (i / (n - 1) - 0.5) * 4.8)
    .add(new THREE.Vector3(0, 1.4 + 1.0 * Math.sin(i * 2.39996), 0)));
  lista.forEach((v, i) => p.atributo.setXYZ(i, v.x, v.y, v.z));
  p.atributo.needsUpdate = true;
  line.geometria.setDrawRange(0, 0);
  const vistos = new Set();
  return {
    atualizar({ entrada }) {
      let alvo = -1, melhor = toque ? 0.064 : 0.032;
      for (let i = 0; i < n; i++) {
        if (vistos.has(i)) continue;
        projetado.copy(lista[i]).project(camera);
        const d = Math.hypot(entrada.x - projetado.x, entrada.y - projetado.y);
        if (projetado.z >= -1 && projetado.z <= 1 && d < melhor) { melhor = d; alvo = i; }
      }
      if (alvo < 0) return;
      const v = lista[alvo];
      line.atributo.setXYZ(vistos.size, v.x, v.y, v.z);
      vistos.add(alvo);
      line.atributo.needsUpdate = true;
      line.geometria.setDrawRange(0, vistos.size);
      registrarAcerto();
    },
  };
}

export const particulas = [
  { id: "vagalumes-de-trilha", nome: "Vaga-lumes de trilha", descricao: "Caminhe perto das luzes para recolhê-las.", duracao: 18, criar: coletar },
  { id: "trama-de-luz", nome: "Trama de luz", descricao: "Desenhe no espaço com os próprios passos.", duracao: 14, criar: trilha(true) },
  { id: "pulso-atomizado", nome: "Pulso atomizado", descricao: "Aproxime-se do anel para dispersar suas partículas.", duracao: 12, criar: atomizar },
  { id: "constelacao-de-mira", nome: "Constelação de mira", descricao: "Passe o cursor ou o dedo pelas estrelas para ligá-las.", duracao: 18, criar: estrelas },
  { id: "rastro-fosforescente", nome: "Rastro fosforescente", descricao: "Corra e observe as pós-imagens dos seus passos.", duracao: 12, criar: trilha(false) },
];
