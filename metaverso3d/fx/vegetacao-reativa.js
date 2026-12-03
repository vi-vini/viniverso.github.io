import * as THREE from "three";

const vertice = `
  uniform float tempoCapim;
  uniform vec3 pesCapim;
  uniform float pisarCapim;
  varying float alturaCapim;
  varying float sombraCapim;
  varying vec3 corCapim;
  #include <fog_pars_vertex>

  void main() {
    vec3 base = (modelMatrix * instanceMatrix[3]).xyz;
    vec3 mundo = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
    vec2 vento = vec2(0.26, 0.13) * sin(1.8 * tempoCapim + 0.72 * base.x + 0.43 * base.z);
    vec2 afastar = base.xz - pesCapim.xz;
    float distancia = length(afastar);
    float contato = pisarCapim * (1.0 - smoothstep(0.22, 1.0, distancia));
    contato *= 1.0 - smoothstep(0.24, 0.72, abs(pesCapim.y - base.y));
    mundo.xz += position.y * position.y * (vento + 0.5 * contato * afastar / max(0.14, distancia));
    mundo.y -= position.y * 0.31 * contato;
    alturaCapim = position.y;
    sombraCapim = contato;
    corCapim = instanceColor;
    vec4 mvPosition = viewMatrix * vec4(mundo, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const fragmento = `
  varying float alturaCapim;
  varying float sombraCapim;
  varying vec3 corCapim;
  #include <fog_pars_fragment>

  void main() {
    vec3 cor = corCapim * mix(0.43, 1.23, alturaCapim) * (1.0 - 0.19 * sombraCapim);
    gl_FragColor = vec4(cor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

export function criarVegetacao({ centro, chao, quantidade, pisadas }) {
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute("position", new THREE.Float32BufferAttribute([
    -0.055, 0, 0, 0.055, 0, 0, -0.043, 0.55, 0, 0.036, 0.55, 0, 0, 1, -0.08,
  ], 3));
  geometria.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);

  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    tempoCapim: { value: 0 },
    pesCapim: { value: new THREE.Vector3() },
    pisarCapim: { value: 0 },
  }]);
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: vertice, fragmentShader: fragmento, fog: true, side: THREE.DoubleSide,
  });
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
