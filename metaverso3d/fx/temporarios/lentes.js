import * as THREE from "three";

function vidro({ grupo, camera, jogador, toque }) {
  const geo = new THREE.IcosahedronGeometry(0.58, 4);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xcab5ff, roughness: 0.15, metalness: 0.06, transmission: toque ? 0 : 0.82,
    thickness: 0.47, ior: 1.3, transparent: toque, opacity: toque ? 0.56 : 1, depthWrite: !toque,
  });
  const orb = new THREE.Mesh(geo, material);
  const frente = new THREE.Vector3(), direita = new THREE.Vector3();
  grupo.add(orb);
  return {
    atualizar({ tempo, entrada }) {
      camera.getWorldDirection(frente).setY(0).normalize();
      direita.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
      orb.position.copy(jogador.position).addScaledVector(frente, 2.8).addScaledVector(direita, entrada.x);
      orb.position.y += 1.42 + entrada.y * 0.72;
      orb.rotation.set(tempo * 0.42, tempo * 0.75, 0);
      const t = Math.sin(tempo * 3);
      orb.scale.set(1 + t * 0.14, 1 - t * 0.18, 1 + t * 0.07);
    },
  };
}

function contraste({ tela }) {
  const anterior = tela.style.filter;
  return {
    atualizar({ progresso }) {
      const k = Math.min(1, progresso * 9, (1 - progresso) * 9);
      tela.style.filter = [anterior === "none" ? "" : anterior, "grayscale(" + k + ") contrast(" + (1 + k * 0.27) + ")"].filter(Boolean).join(" ");
    },
    encerrar() { tela.style.filter = anterior; },
  };
}

function janela({ tela }) {
  const camada = document.createElement("div");
  camada.className = "janela-cromatica";
  camada.setAttribute("aria-hidden", "true");
  tela.after(camada);
  return {
    atualizar({ entrada, progresso }) {
      camada.style.setProperty("--janela-x", ((entrada.x + 1) * 50) + "%");
      camada.style.setProperty("--janela-y", ((1 - entrada.y) * 50) + "%");
      camada.style.opacity = Math.min(1, progresso * 8, (1 - progresso) * 8);
    },
    encerrar() { camada.remove(); },
  };
}

function seta({ grupo, jogador, camera, pontoChao, registrarAcerto }) {
  const textura = document.createElement("canvas");
  textura.width = 256;
  textura.height = 96;
  const ctx = textura.getContext("2d");
  ctx.fillStyle = "#231a37";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(8, 12, 240, 72, 20);
  else ctx.rect(8, 12, 240, 72);
  ctx.fill();
  ctx.font = "700 34px system-ui";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillStyle = "#fcde9f";
  ctx.fillText("SIGA A LUZ", 128, 48);
  const mapa = new THREE.CanvasTexture(textura);
  mapa.colorSpace = THREE.SRGBColorSpace;
  const aviso = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false }));
  aviso.scale.set(1.75, 0.64, 1);
  grupo.add(aviso);
  const alvo = jogador.position.clone().addScaledVector(camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize(), 4);
  alvo.y = pontoChao(alvo.x, alvo.y + 1.8, alvo.z, 3.6) ?? alvo.y;
  const brilho = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd989 }));
  brilho.position.copy(alvo);
  brilho.position.y += 0.55;
  grupo.add(brilho);
  let chegou = false;
  return {
    atualizar({ tempo, progresso }) {
      aviso.position.copy(alvo);
      aviso.position.y += 1.45 + Math.sin(tempo * 3) * 0.14;
      aviso.material.opacity = Math.min(1, (1 - progresso) * 5);
      brilho.scale.setScalar(1 + Math.sin(tempo * 4) * 0.2);
      if (!chegou && jogador.position.distanceToSquared(alvo) < 0.94) {
        chegou = true;
        brilho.material.color.setHex(0x92f1b7);
        registrarAcerto();
      }
    },
  };
}

export const lentes = [
  { id: "lente-de-vidro", nome: "Lente de vidro", descricao: "Arraste para deslocar a lente líquida à frente do personagem.", duracao: 12, criar: vidro },
  { id: "contraste-de-cena", nome: "Contraste de cena", descricao: "Leia as formas do cenário em monocromia por um instante.", duracao: 8, criar: contraste },
  { id: "janela-cromatica", nome: "Janela cromática", descricao: "Mova o cursor ou o dedo para revelar a área nítida da janela.", duracao: 11, criar: janela },
  { id: "sinal-de-luz", nome: "Sinal de luz", descricao: "Alcance a luz sob o texto suspenso para marcar um ponto.", duracao: 14, criar: seta },
];
