import * as THREE from "three";

function aneis({ grupo, jogador }, cor) {
  const material = new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const aro = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.64, 40), material);
  aro.rotation.x = -Math.PI / 2;
  grupo.add(aro);
  return {
    atualizar({ tempo, progresso }) {
      aro.position.copy(jogador.position);
      aro.position.y += 0.07;
      aro.scale.setScalar(1.1 + 0.22 * Math.sin(tempo * 6));
      material.opacity = Math.min(0.85, (1 - progresso) * 5);
    },
  };
}

function dado({ grupo, jogador, camera, registrarAcerto, pontoChao }) {
  const geometria = new THREE.BoxGeometry(0.52, 0.52, 0.52);
  const padroes = [
    [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]],
    [[-1, -1], [-1, 1], [1, -1], [1, 1]], [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, 0]],
    [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]],
  ];
  const materiais = padroes.map((padrao) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const tinta = canvas.getContext("2d");
    tinta.fillStyle = "#f3dfb4";
    tinta.fillRect(0, 0, 64, 64);
    tinta.fillStyle = "#472e52";
    for (const [x, y] of padrao) {
      tinta.beginPath();
      tinta.arc(32 + x * 15, 32 + y * 15, 5, 0, 2 * Math.PI);
      tinta.fill();
    }
    const mapa = new THREE.CanvasTexture(canvas);
    mapa.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.35 });
  });
  const cubo = new THREE.Mesh(geometria, materiais);
  const frente = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  const origem = jogador.position.clone().addScaledVector(frente, 1.2);
  const fim = origem.clone().addScaledVector(frente, 2.6);
  fim.y = pontoChao(fim.x, fim.y + 2.2, fim.z, 4.4) ?? fim.y;
  const resultado = 1 + Math.floor(Math.random() * 6);
  const cima = new THREE.Vector3(0, 1, 0);
  const normais = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const alvo = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...normais[resultado - 1]), cima);
  cubo.position.copy(origem).add(new THREE.Vector3(0, 0.95, 0));
  grupo.add(cubo);
  let rolou = false;
  return {
    atualizar({ tempo }) {
      const t = Math.min(1, tempo / 2.1);
      cubo.position.lerpVectors(origem, fim, 1 - (1 - t) ** 2);
      cubo.position.y += 0.27 + Math.abs(Math.cos(t * 9.5)) * (1 - t) * 1.05;
      if (t < 1) {
        cubo.rotation.set(t * 16, t * 12, t * 18);
        cubo.quaternion.slerp(alvo, THREE.MathUtils.smoothstep(t, 0.72, 1));
      } else if (!rolou) {
        cubo.quaternion.copy(alvo);
        rolou = true;
        registrarAcerto(resultado);
      }
    },
  };
}

function campo({ grupo, jogador, camera, pontoChao, registrarAcerto, toque }) {
  const centro = jogador.position.clone().addScaledVector(camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize(), 2.4);
  const maximo = toque ? 5 : 9;
  const geo = new THREE.IcosahedronGeometry(0.17, 1);
  const mat = new THREE.MeshStandardMaterial({ color: 0x9defc6, emissive: 0x124124, roughness: 0.42 });
  const marca = aneis({ grupo, jogador }, 0x9defc6);
  const acao = new THREE.Vector3();
  const bolas = Array.from({ length: maximo }, (_, i) => {
    const malha = new THREE.Mesh(geo, mat);
    const a = i * 2.39996;
    malha.position.copy(centro).add(new THREE.Vector3(Math.cos(a) * (0.7 + (i % 3) * 0.41), 0.3, Math.sin(a) * 1.45));
    grupo.add(malha);
    const nivel = pontoChao(malha.position.x, centro.y + 2, malha.position.z, 4) ?? centro.y;
    const origem = malha.position.clone().setY(nivel + 0.2);
    malha.position.copy(origem);
    return { malha, origem, velo: new THREE.Vector3(), contado: false };
  });
  return {
    atualizar(quadro) {
      const { dt } = quadro;
      marca.atualizar(quadro);
      for (const b of bolas) {
        const m = b.malha;
        acao.copy(m.position).sub(jogador.position).setY(0);
        const d = acao.length();
        if (d < 1.4 && d > 0.001) {
          b.velo.addScaledVector(acao, (1.4 - d) * dt * 11 / d);
          if (!b.contado) { b.contado = true; registrarAcerto(); }
        }
        b.velo.x += (b.origem.x - m.position.x) * dt * 3;
        b.velo.z += (b.origem.z - m.position.z) * dt * 3;
        b.velo.multiplyScalar(Math.exp(-3.5 * dt));
        m.position.addScaledVector(b.velo, dt);
        m.position.y = b.origem.y + Math.min(0.45, b.velo.length() * 0.09);
        m.rotation.x += b.velo.z * dt * 3;
      }
    },
  };
}

function gotas({ grupo, jogador, camera }) {
  const geo = new THREE.SphereGeometry(0.29, 16, 10);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffb777, roughness: 0.29, metalness: 0.17 });
  const gotas = Array.from({ length: 5 }, () => {
    const m = new THREE.Mesh(geo, mat);
    grupo.add(m);
    return m;
  });
  const direita = new THREE.Vector3();
  const frente = new THREE.Vector3();
  const centro = new THREE.Vector3();
  return {
    atualizar({ entrada, tempo, dt }) {
      camera.getWorldDirection(frente).setY(0).normalize();
      direita.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
      centro.copy(jogador.position).addScaledVector(frente, 2.2).addScaledVector(direita, entrada.x * 1.25);
      centro.y += 1.0 + entrada.y * 0.8;
      gotas.forEach((gota, i) => {
        const a = i * Math.PI * 2 / gotas.length + tempo * 1.5;
        const raio = 0.23 + 0.36 * (1 + Math.sin(tempo * 2)) / 2;
        const x = centro.x + Math.cos(a) * raio, y = centro.y + Math.sin(a) * raio;
        const k = tempo < 0.1 ? 1 : Math.min(1, 8 * dt);
        gota.position.x = THREE.MathUtils.lerp(gota.position.x, x, k);
        gota.position.y = THREE.MathUtils.lerp(gota.position.y, y, k);
        gota.position.z = THREE.MathUtils.lerp(gota.position.z, centro.z + Math.cos(a * 2) * 0.22, k);
      });
    },
  };
}

export const fisica = [
  { id: "dado-do-acaso", nome: "Dado do acaso", descricao: "Role um dado que se acomoda à sua frente e mostra o valor sorteado.", duracao: 9, criar: dado },
  { id: "campo-elastico", nome: "Campo elástico", descricao: "Caminhe perto das esferas para empurrá-las e ganhar pontos.", duracao: 18, criar: campo },
  { id: "gotas-em-fusao", nome: "Gotas em fusão", descricao: "Mova o cursor ou o dedo para conduzir as gotas que se unem e se afastam.", duracao: 12, criar: gotas },
  { id: "salto-leve", nome: "Salto leve", descricao: "Pule para sentir a gravidade reduzida por alguns segundos.", duracao: 12, movimento: { gravidade: 0.44, impulso: 0.9 }, criar: ctx => aneis(ctx, 0xb89bff) },
  { id: "arranque-de-cor", nome: "Arranque de cor", descricao: "Aproveite o movimento mais rápido enquanto o anel estiver aceso.", duracao: 9, movimento: { velocidade: 1.43 }, criar: ctx => aneis(ctx, 0xffb573) },
];
