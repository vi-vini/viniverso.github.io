import { Color, DataTexture, FloatType, Matrix4, RGBAFormat, Vector3 } from "three";

// Pintura por pontos no shader da escultura.
//
// A versão por DecalGeometry recortava a malha inteira a cada carimbo: na Clara Camarão (314 mil triângulos)
// isso custava de 70 ms (mão) a 420 ms (saia) por carimbo, e cada marca virava uma malha nova de até
// 39 mil vértices. Aqui cada carimbo é só um ponto guardado numa textura de dados da peça atingida
// (posição e normal no espaço da peça, raio); o fragment shader da peça tinge os pixels próximos.
// Custo por carimbo: um raio (com BVH) e 8 floats. As marcas acompanham as peças quando elas se separam,
// porque ficam no espaço local de cada uma.

const ESPACO = 0.06; // distância mínima entre carimbos do mesmo traço (m)
const RAIO = 0.13; // raio do carimbo no mundo (m)
const COR_MIOLO = new Color("#ffe3a3"); // as mesmas cores do pincel da versão por decalques
const COR_BORDA = new Color("#ff994d");

const _inversa = new Matrix4();
const _local = new Vector3();
const _escala = new Vector3();

function prepararPeca(malha, capacidade) {
  if (malha.userData.pintura) return malha.userData.pintura;
  const dados = new Float32Array(capacidade * 2 * 4);
  const textura = new DataTexture(dados, 2, capacidade, RGBAFormat, FloatType);
  textura.needsUpdate = true;
  const uniforms = {
    pinturaDados: { value: textura },
    pinturaQtd: { value: 0 },
    pinturaMiolo: { value: COR_MIOLO },
    pinturaBorda: { value: COR_BORDA },
  };
  // material próprio por peça: cada uma guarda seus pontos; o programa é compartilhado pela chave
  const material = malha.material.clone();
  const anterior = material.onBeforeCompile;
  material.onBeforeCompile = function (shader, renderer) {
    anterior?.call(this, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPintLocal;\nvarying vec3 vPintNormal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPintLocal = position;\nvPintNormal = normal;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vPintLocal;
        varying vec3 vPintNormal;
        uniform highp sampler2D pinturaDados;
        uniform int pinturaQtd;
        uniform vec3 pinturaMiolo;
        uniform vec3 pinturaBorda;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        {
          vec3 nP = normalize(vPintNormal);
          for (int i = 0; i < ${capacidade}; i++) {
            if (i >= pinturaQtd) break;
            vec4 a = texelFetch(pinturaDados, ivec2(0, i), 0);
            float d = length(vPintLocal - a.xyz) / a.w;
            if (d >= 1.0) continue;
            vec4 b = texelFetch(pinturaDados, ivec2(1, i), 0);
            float lado = smoothstep(0.05, 0.35, dot(nP, b.xyz));
            float alfa = (1.0 - smoothstep(0.62, 1.0, d)) * lado * b.w;
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(pinturaMiolo, pinturaBorda, smoothstep(0.2, 0.65, d)), alfa);
          }
        }`);
  };
  const chave = material.customProgramCacheKey();
  material.customProgramCacheKey = () => chave + "|pintura" + capacidade;
  malha.material = material;
  const estado = { dados, textura, uniforms, proximo: 0, capacidade };
  malha.userData.pintura = estado;
  return estado;
}

export function criarPintura(limite) {
  const capacidade = limite;
  const pecas = new Set();
  const ultimaPosicao = new Vector3();
  let ultimaMalha = null;
  let total = 0;

  return {
    get quantidade() { return total; },
    comecarTraco() { ultimaMalha = null; },
    pintar({ object: malha, point, face }, direcao) {
      if (!face || (ultimaMalha === malha && ultimaPosicao.distanceToSquared(point) < ESPACO * ESPACO)) return;
      const p = prepararPeca(malha, capacidade);
      pecas.add(malha);
      // ponto e normal no espaço da geometria (o mesmo do atributo position no shader)
      _inversa.copy(malha.matrixWorld).invert();
      _local.copy(point).applyMatrix4(_inversa);
      _escala.setFromMatrixScale(malha.matrixWorld);
      const raio = RAIO / Math.max(_escala.x, _escala.y, _escala.z);
      const i = p.proximo % p.capacidade;
      p.dados.set([_local.x, _local.y, _local.z, raio, face.normal.x, face.normal.y, face.normal.z, 0.91], i * 8);
      p.proximo++;
      p.uniforms.pinturaQtd.value = Math.min(p.proximo, p.capacidade);
      p.textura.needsUpdate = true;
      total++;
      ultimaPosicao.copy(point);
      ultimaMalha = malha;
    },
    limpar() {
      for (const malha of pecas) {
        const p = malha.userData.pintura;
        p.proximo = 0;
        p.uniforms.pinturaQtd.value = 0;
      }
      total = 0;
      ultimaMalha = null;
    },
  };
}
