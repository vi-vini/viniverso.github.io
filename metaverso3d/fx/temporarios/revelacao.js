import {
  Color, DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, MeshBasicMaterial, Object3D, TorusGeometry,
  Vector2, Vector3,
} from "three";

const RAIO = 0.43;
const POSICOES = [[2.0, 0], [2.5, -1.15], [2.8, 1.2], [3.7, -0.4], [3.5, 1.7], [1.8, -2.0], [1.5, 1.5]];

function materialDaJanela(uniformes) {
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniformes);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform vec2 ecosCentro;
        uniform vec2 ecosTela;
        uniform float ecosRaio;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec2 deltaEcos = 2.0 * gl_FragCoord.xy / ecosTela - 1.0 - ecosCentro;
        deltaEcos *= ecosTela / min(ecosTela.x, ecosTela.y);
        float distanciaEcos = length(deltaEcos);
        if (distanciaEcos >= ecosRaio) discard;
        diffuseColor.a *= 1.0 - smoothstep(ecosRaio - 0.04, ecosRaio, distanciaEcos);`);
  };
  return material;
}

function prepararEcos({ grupo, camera, jogador, tela, toque, pontoChao, visivelDaCamera, registrarAcerto }) {
  const frente = camera.getWorldDirection(new Vector3()).setY(0).normalize();
  const direita = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
  const ecos = [];
  for (const [avanco, lateral] of POSICOES) {
    const base = jogador.position.clone().addScaledVector(frente, avanco).addScaledVector(direita, lateral);
    const y = pontoChao(base.x, jogador.position.y + 2.25, base.z, 4.5);
    if (!Number.isFinite(y) || Math.abs(y - jogador.position.y) > 1.3) continue;
    base.y = y + 0.58;
    ecos.push(base);
    if (ecos.length === (toque ? 3 : 4)) break;
  }

  const dimensoes = new Vector2();
  const centro = new Vector2();
  const material = materialDaJanela({
    ecosCentro: { value: centro }, ecosTela: { value: dimensoes }, ecosRaio: { value: RAIO },
  });
  const capacidade = Math.max(1, ecos.length);
  const cristais = new InstancedMesh(new IcosahedronGeometry(0.21), material, capacidade);
  cristais.name = "Ecos recortados pela lente";
  const orbitas = new InstancedMesh(new TorusGeometry(0.34, 0.026, 5, 22), material, capacidade);
  for (const m of [cristais, orbitas]) {
    m.count = 0;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(DynamicDrawUsage);
    grupo.add(m);
  }
  const cores = [0xafffe4, 0xe1b9ff, 0xffcd86, 0xbca7ff].map(cor => new Color(cor));
  const transformacao = new Object3D();
  const projetado = new Vector3();

  const aro = document.createElement("div");
  aro.className = "borda-ecos";
  aro.setAttribute("aria-hidden", "true");
  aro.style.setProperty("--diametro-ecos", String(RAIO * 100) + "vmin");
  tela.after(aro);

  return {
    atualizar({ entrada, tempo }) {
      if (!toque) centro.copy(entrada);
      dimensoes.set(Math.max(1, tela.width), Math.max(1, tela.height));
      const lado = Math.min(dimensoes.x, dimensoes.y);
      aro.style.setProperty("--janela-x", ((entrada.x + 1) * 50) + "%");
      aro.style.setProperty("--janela-y", ((1 - entrada.y) * 50) + "%");

      let i = 0;
      for (let leitura = 0; leitura < ecos.length;) {
        const eco = ecos[leitura];
        transformacao.position.copy(eco);
        transformacao.position.y += 0.10 * Math.sin(tempo * 3 + eco.x);
        projetado.copy(transformacao.position).project(camera);
        const naJanela = projetado.z >= -1 && projetado.z <= 1 && Math.hypot(
          (projetado.x - centro.x) * dimensoes.x / lado,
          (projetado.y - centro.y) * dimensoes.y / lado,
        ) < RAIO - 0.04;

        if (naJanela && jogador.position.distanceToSquared(eco) < 1.4 && visivelDaCamera(transformacao.position)) {
          ecos.splice(leitura, 1);
          registrarAcerto();
          continue;
        }

        const cor = cores[i];
        transformacao.rotation.set(0.4, tempo * 1.9 + eco.z, 0.4);
        transformacao.updateMatrix();
        cristais.setMatrixAt(i, transformacao.matrix);
        cristais.setColorAt(i, cor);
        transformacao.rotation.set(Math.PI / 2.4, tempo * 1.1, 0.12);
        transformacao.updateMatrix();
        orbitas.setMatrixAt(i, transformacao.matrix);
        orbitas.setColorAt(i, cor);
        i++;
        leitura++;
      }
      for (const m of [cristais, orbitas]) {
        m.count = i;
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    },
    encerrar() { aro.remove(); },
  };
}

export const revelacao = {
  id: "ecos-ocultos", nome: "Ecos ocultos",
  descricao: "Aproxime-se de um cristal enquanto ele aparece na lente. No celular, vire a câmera para mirar.",
  duracao: 24, criar: prepararEcos,
};
