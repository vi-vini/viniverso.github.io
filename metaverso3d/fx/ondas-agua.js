import * as THREE from "three";

const QUANTIDADE = 4;
const DURACAO = 1.7;
const INTERVALO_CONSULTA = 0.08;
const INTERVALO_ONDA = 0.22;
const DISTANCIA_PASSO = 0.45;
const ALTURA_CONSULTA = 0.38;
const BAIXO_CONSULTA = 0.28;
const BAIXO = new THREE.Vector3(0, -1, 0);

function aplicarOndas(material, ondas, tempo) {
  const compilar = material.onBeforeCompile;
  const programa = material.customProgramCacheKey();
  material.customProgramCacheKey = () => programa + "|ondas-contato";
  material.onBeforeCompile = function (shader, renderer) {
    compilar.call(this, shader, renderer);
    shader.uniforms.ondasContato = { value: ondas };
    shader.uniforms.ondasTempo = tempo;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 ondasMundo;")
      .replace("#include <project_vertex>", `
        ondasMundo = (modelMatrix * vec4(transformed, 1.0)).xz;
        #include <project_vertex>
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec2 ondasMundo;
        uniform vec3 ondasContato[${QUANTIDADE}];
        uniform float ondasTempo;
      `)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float relevoOnda = 0.0;
        for (int i = 0; i < ${QUANTIDADE}; ++i) {
          vec3 onda = ondasContato[i];
          float idade = ondasTempo - onda.z;
          if (idade >= 0.0 && idade < ${DURACAO}) {
            float distancia = length(ondasMundo - onda.xy);
            float raio = 0.07 + idade * 1.7;
            float faixa = 1.0 - smoothstep(0.025, 0.14, abs(distancia - raio));
            float envelope = smoothstep(0.0, 0.09, idade) * (1.0 - smoothstep(0.35, ${DURACAO}, idade));
            relevoOnda = max(relevoOnda, faixa * envelope);
          }
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.86, 1.0), 0.72 * relevoOnda);
      `);
  };
}

export function criarOndasAgua() {
  const tempo = { value: 0 };
  const superficies = [];
  const registros = new Map();
  const raio = new THREE.Raycaster(undefined, undefined, 0, ALTURA_CONSULTA + BAIXO_CONSULTA);
  raio.firstHitOnly = true;
  const intersecoes = [];
  const origem = new THREE.Vector3();
  const ultimoPonto = new THREE.Vector2();
  let contato = null;
  let ultimaOnda = -Infinity;
  let consultarEm = 0;

  function registrar(malha, material) {
    const ondas = Array.from({ length: QUANTIDADE }, () => new THREE.Vector3(0, 0, -2 * DURACAO));
    aplicarOndas(material, ondas, tempo);
    malha.geometry.computeBoundingBox();
    superficies.push(malha);
    registros.set(malha, { ondas, indice: 0 });
  }

  function atualizar(segundos, pes) {
    tempo.value = segundos;
    if (!pes) {
      contato = null;
      consultarEm = 0;
      return;
    }
    if (segundos < consultarEm || superficies.length === 0) return;
    consultarEm = segundos + INTERVALO_CONSULTA;

    origem.copy(pes);
    origem.y += ALTURA_CONSULTA;
    raio.set(origem, BAIXO);
    intersecoes.length = 0;
    raio.intersectObjects(superficies, false, intersecoes);
    const atingida = intersecoes[0];
    if (!atingida) {
      contato = null;
      return;
    }

    const { object, point } = atingida;
    if (contato === object && (
      segundos - ultimaOnda < INTERVALO_ONDA ||
      Math.hypot(point.x - ultimoPonto.x, point.z - ultimoPonto.y) < DISTANCIA_PASSO
    )) return;

    const registro = registros.get(object);
    registro.ondas[registro.indice].set(point.x, point.z, segundos);
    registro.indice = (registro.indice + 1) % QUANTIDADE;
    ultimoPonto.set(point.x, point.z);
    ultimaOnda = segundos;
    contato = object;
  }

  return { registrar, atualizar };
}
