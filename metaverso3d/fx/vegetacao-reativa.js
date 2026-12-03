import * as THREE from "three";

// Material com iluminação da cena (Lambert), para o capim receber a mesma luz, névoa e sombra de cor
// do terreno; vento e pisoteio entram no vértice, calculados no espaço do mundo e devolvidos ao espaço
// da lâmina antes da projeção normal do three.
function materialCapim(uniforms) {
  const material = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>
        uniform float tempoCapim;
        uniform vec3 pesCapim;
        uniform float pisarCapim;
        varying float alturaCapim;
        varying float sombraCapim;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        {
          mat4 lamina = modelMatrix * instanceMatrix;
          vec3 base = lamina[3].xyz;
          vec3 mundo = (lamina * vec4(transformed, 1.0)).xyz;
          vec2 vento = vec2(0.26, 0.13) * sin(1.8 * tempoCapim + 0.72 * base.x + 0.43 * base.z);
          vec2 afastar = base.xz - pesCapim.xz;
          float distancia = length(afastar);
          float contato = pisarCapim * (1.0 - smoothstep(0.22, 1.0, distancia));
          contato *= 1.0 - smoothstep(0.24, 0.72, abs(pesCapim.y - base.y));
          mundo.xz += position.y * position.y * (vento + 0.5 * contato * afastar / max(0.14, distancia));
          mundo.y -= position.y * 0.31 * contato;
          transformed = (inverse(lamina) * vec4(mundo, 1.0)).xyz;
          alturaCapim = position.y;
          sombraCapim = contato;
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float alturaCapim;\nvarying float sombraCapim;")
      // a lâmina é vista dos dois lados: a normal não inverte no verso, senão o capim de costas fica preto
      .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= mix(0.43, 1.23, alturaCapim) * (1.0 - 0.19 * sombraCapim);");
  };
  material.customProgramCacheKey = () => "capim-reativo";
  return material;
}

export function criarVegetacao({ centro, chao, quantidade, pisadas }) {
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute("position", new THREE.Float32BufferAttribute([
    -0.055, 0, 0, 0.055, 0, 0, -0.043, 0.55, 0, 0.036, 0.55, 0, 0, 1, -0.08,
  ], 3));
  geometria.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  // normal para cima em todas as lâminas: o capim recebe a mesma luz que o chão onde está
  geometria.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(5).fill([0, 1, 0]).flat(), 3));

  const uniforms = {
    tempoCapim: { value: 0 },
    pesCapim: { value: new THREE.Vector3() },
    pisarCapim: { value: 0 },
  };
  const material = materialCapim(uniforms);
  const malha = new THREE.InstancedMesh(geometria, material, quantidade);
  malha.name = "Vegetação experimental";
  const amostra = new THREE.Object3D();
  const paleta = [0x64874a, 0x8cad60, 0x527e5e, 0xa5ad61].map(cor => new THREE.Color(cor));
  let semente = 41917;
  const sorte = () => {
    semente = (Math.imul(1664525, semente) + 1013904223) >>> 0;
    return semente / 4294967296;
  };

  let preencheu = 0;
  for (let i = 0; i < quantidade; i++) {
    const angulo = sorte() * Math.PI * 2;
    const raio = Math.sqrt(sorte());
    const x = centro.x + Math.cos(angulo) * raio * 1.8;
    const z = centro.z + Math.sin(angulo) * raio * 2.6;
    const altura = chao(x, centro.y + 1.4, z, 3);
    const tamanho = 0.25 + 0.37 * sorte();
    if (altura === null) continue;
    amostra.position.set(x, altura - 0.025, z);
    amostra.rotation.y = angulo;
    amostra.scale.set(0.7 + tamanho, tamanho, 1);
    amostra.updateMatrix();
    malha.setMatrixAt(preencheu, amostra.matrix);
    malha.setColorAt(preencheu, paleta[i % paleta.length]);
    preencheu++;
  }
  malha.count = preencheu;
  if (preencheu) {
    malha.computeBoundingSphere();
    malha.boundingSphere.radius += 0.65;
  }

  return {
    malha,
    atualizar(tempo, pes) {
      uniforms.tempoCapim.value = tempo;
      uniforms.pisarCapim.value = pisadas && pes ? 1 : 0;
      if (pes) uniforms.pesCapim.value.copy(pes);
    },
  };
}
