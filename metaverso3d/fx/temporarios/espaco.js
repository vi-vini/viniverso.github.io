import * as THREE from "three";

function tunel({ grupo, camera, jogador, toque, registrarAcerto }) {
  const frente = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  const centro = jogador.position.clone().addScaledVector(frente, 2.6);
  centro.y += 1.0;
  const material = new THREE.MeshBasicMaterial({ color: 0x91f4ee, wireframe: true, transparent: true, opacity: 0.83, depthWrite: false });
  const geo = new THREE.TorusGeometry(1.05, 0.035, 4, 6);
  const normal = new THREE.Vector3(0, 0, 1);
  const giro = new THREE.Quaternion().setFromUnitVectors(normal, frente);
  const offset = new THREE.Vector3();
  const aneis = Array.from({ length: toque ? 5 : 9 }, () => {
    const m = new THREE.Mesh(geo, material);
    grupo.add(m);
    return m;
  });
  let passou = false;
  return {
    atualizar({ tempo, progresso }) {
      for (const [i, m] of aneis.entries()) {
        m.position.copy(centro).addScaledVector(frente, i * 0.42);
        m.position.y += 0.14 * Math.sin(i * 0.6 + tempo * 2);
        m.quaternion.copy(giro);
        m.rotateZ(i * 0.2 + tempo * 0.52);
        m.scale.setScalar((1 - i / (aneis.length + 5)) * (1 + 0.11 * Math.sin(tempo * 3 - i)));
      }
      offset.copy(jogador.position).sub(centro).setY(0);
      const profundidade = offset.dot(frente);
      if (!passou && profundidade > 0.1 && profundidade < 1.4 && offset.lengthSq() - profundidade ** 2 < 0.9) {
        passou = true;
        material.color.setHex(0xffb46e);
        registrarAcerto();
      }
      material.opacity = Math.min(0.83, (1 - progresso) * 4);
    },
  };
}

function mosaico({ grupo, jogador, camera, toque, pontoChao, registrarAcerto }, emGrade) {
  const frente = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  const centro = jogador.position.clone().addScaledVector(frente, 3.4);
  const l = toque ? 5 : 7;
  const total = l * l;
  const geo = emGrade ? new THREE.BoxGeometry(0.42, 1, 0.42) : new THREE.OctahedronGeometry(0.23);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, emissive: 0x180b24 });
  const malha = new THREE.InstancedMesh(geo, mat, total);
  malha.frustumCulled = false;
  const o = new THREE.Object3D();
  const cor = new THREE.Color();
  grupo.add(malha);
  const lista = Array.from({ length: total }, (_, i) => {
    const x = centro.x + (i % l - (l - 1) / 2) * 0.55;
    const z = centro.z + (Math.floor(i / l) - (l - 1) / 2) * 0.55;
    return { x, z, y: pontoChao(x, centro.y + 2, z, 4) ?? centro.y, fase: i * 2.39996, contado: false };
  });
  return {
    atualizar({ tempo }) {
      lista.forEach((d, i) => {
        const distancia = Math.hypot(jogador.position.x - d.x, jogador.position.z - d.z);
        const ativacao = Math.max(0, 1 - distancia / 1.55);
        if (!d.contado && distancia < 0.46 && Math.abs(jogador.position.y - d.y) < 1.1) {
          d.contado = true;
          registrarAcerto();
        }
        const altura = 0.10 + 0.24 * (1 + Math.sin(d.fase + tempo * 2.8)) + ativacao * 0.61;
        o.position.set(d.x, d.y + (emGrade ? altura / 2 : 0.35 + altura), d.z);
        o.rotation.set(emGrade ? 0 : tempo + d.fase, emGrade ? 0 : tempo * 0.8, 0);
        o.scale.set(1, emGrade ? altura : 0.68 + ativacao, 1);
        o.updateMatrix();
        malha.setMatrixAt(i, o.matrix);
        cor.setHSL(d.contado ? 0.09 : (emGrade ? 0.48 : 0.75), 0.61, 0.37 + ativacao * 0.21);
        malha.setColorAt(i, cor);
      });
      malha.instanceColor.needsUpdate = true;
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}

function globo({ grupo, jogador, camera, toque }) {
  const geo = new THREE.SphereGeometry(0.69, toque ? 14 : 22, 12);
  const rede = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x86ead7, size: 0.048, transparent: true, opacity: 0.88, depthWrite: false }));
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.013, 5, 48), new THREE.MeshBasicMaterial({ color: 0xb6a0ff }));
  const marcador = new THREE.Mesh(new THREE.SphereGeometry(0.065, 9, 6), new THREE.MeshBasicMaterial({ color: 0xffcd88 }));
  const mapa = new THREE.Group();
  mapa.add(rede, anel, marcador);
  grupo.add(mapa);
  anel.rotation.x = -0.9;
  const origem = jogador.position.clone();
  const frente = new THREE.Vector3(), rumo = new THREE.Vector3();
  return {
    atualizar({ tempo }) {
      camera.getWorldDirection(frente).setY(0).normalize();
      mapa.position.copy(jogador.position).addScaledVector(frente, 2.2);
      mapa.position.y += 1.64;
      rede.rotation.y = tempo * 0.42;
      rumo.copy(jogador.position).sub(origem);
      rumo.y = 0.46;
      marcador.position.copy(rumo.normalize().multiplyScalar(0.71));
    },
  };
}

export const espaco = [
  { id: "tunel-de-trama", nome: "Túnel de trama", descricao: "Atravesse a boca do túnel para mudar sua luz.", duracao: 16, criar: tunel },
  { id: "grade-reativa", nome: "Grade reativa", descricao: "Pise nas células para acendê-las.", duracao: 17, criar: ctx => mosaico(ctx, true) },
  { id: "poligonos-reativos", nome: "Polígonos reativos", descricao: "Explore o mosaico suspenso e transforme os polígonos à medida que passa.", duracao: 17, criar: ctx => mosaico(ctx, false) },
  { id: "globo-de-orientacao", nome: "Globo de orientação", descricao: "Veja no globo a direção do seu deslocamento desde a ativação.", duracao: 15, criar: globo },
];
