import { Box3, Color, DataTexture, FloatType, Matrix4, RGBAFormat, Vector3 } from "three";

// Pintura por pontos no shader da escultura.
//
// A versão por DecalGeometry recortava a malha inteira a cada carimbo: na Clara Camarão (314 mil triângulos)
// isso custava de 70 ms (mão) a 420 ms (saia) por carimbo, e cada marca virava uma malha nova de até
// 39 mil vértices. Aqui cada carimbo é só um ponto guardado numa textura de dados da peça atingida
// (posição e normal no espaço da peça, raio); o fragment shader da peça tinge os pixels próximos.
// As marcas acompanham as peças quando elas se separam porque ficam no espaço local de cada uma.
// O shader só percorre os carimbos dos pixels que estiverem dentro da caixa da pintura.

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
  const limites = new Box3();
  const uniforms = {
    pinturaDados: { value: textura },
    pinturaQtd: { value: 0 },
    pinturaInicio: { value: 0 },
    pinturaMin: { value: limites.min },
    pinturaMax: { value: limites.max },
    pinturaMiolo: { value: COR_MIOLO },
    pinturaBorda: { value: COR_BORDA },
  };
  // material próprio por peça: cada uma guarda seus pontos; o programa é compartilhado pela chave
  const original = malha.material;
  const material = original.clone();
  const anterior = original.onBeforeCompile;
  const chave = original.customProgramCacheKey();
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
        uniform int pinturaInicio;
        uniform vec3 pinturaMin;
        uniform vec3 pinturaMax;
        uniform vec3 pinturaMiolo;
        uniform vec3 pinturaBorda;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        if (pinturaQtd > 0 && all(greaterThanEqual(vPintLocal, pinturaMin)) && all(lessThanEqual(vPintLocal, pinturaMax))) {
          vec3 nP = normalize(vPintNormal);
          for (int i = 0; i < ${capacidade}; i++) {
            if (i >= pinturaQtd) break;
            int linha = pinturaInicio + i;
            if (linha >= ${capacidade}) linha -= ${capacidade};
            vec4 a = texelFetch(pinturaDados, ivec2(0, linha), 0);
            float d = length(vPintLocal - a.xyz) / a.w;
            if (d >= 1.0) continue;
            vec4 b = texelFetch(pinturaDados, ivec2(1, linha), 0);
            float lado = smoothstep(0.05, 0.35, dot(nP, b.xyz));
            float alfa = (1.0 - smoothstep(0.62, 1.0, d)) * lado * b.w;
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(pinturaMiolo, pinturaBorda, smoothstep(0.2, 0.65, d)), alfa);
          }
        }`);
  };
  material.customProgramCacheKey = () => chave + "|pintura-limites" + capacidade;
  malha.material = material;
  const estado = { dados, textura, uniforms, proximo: 0, capacidade, limites };
  malha.userData.pintura = estado;
  return estado;
}

function incluirNosLimites(p, indice) {
  const raio = p.dados[indice + 3];
  _local.fromArray(p.dados, indice);
  p.limites.expandByPoint(_local.addScalar(-raio));
  p.limites.expandByPoint(_local.addScalar(2 * raio));
}

function recalcularLimites(p) {
  p.limites.makeEmpty();
  for (let i = 0; i < p.uniforms.pinturaQtd.value * 8; i += 8) incluirNosLimites(p, i);
}

export function criarPintura(limite) {
  const capacidade = limite;
  const pecas = new Set();
  const ultimaPosicao = new Vector3();
  let ultimaMalha = null;
  let total = 0;

  return {
    get quantidade() { return total; },
    preparar(malhas) {
      for (const malha of malhas) {
        prepararPeca(malha, capacidade);
        pecas.add(malha);
      }
    },
    comecarTraco() { ultimaMalha = null; },
    suspender() {
      const anterior = Array.from(pecas, malha => {
        const p = malha.userData.pintura;
        return { p, dados: p.dados.slice(), proximo: p.proximo, qtd: p.uniforms.pinturaQtd.value, inicio: p.uniforms.pinturaInicio.value };
      });
      const quantidade = total;
      this.limpar();
      return () => {
        this.limpar();
        for (const { p, dados, proximo, qtd, inicio } of anterior) {
          p.dados.set(dados);
          p.proximo = proximo;
          p.uniforms.pinturaQtd.value = qtd;
          p.uniforms.pinturaInicio.value = inicio;
          recalcularLimites(p);
          p.textura.needsUpdate = true;
        }
        total = quantidade;
      };
    },
    pintar({ object: malha, point, face }) {
      if (!face || (ultimaMalha === malha && ultimaPosicao.distanceToSquared(point) < ESPACO * ESPACO)) return;
      const p = prepararPeca(malha, capacidade);
      pecas.add(malha);
      // ponto e normal no espaço da geometria (o mesmo do atributo position no shader)
      _inversa.copy(malha.matrixWorld).invert();
      _local.copy(point).applyMatrix4(_inversa);
      _escala.setFromMatrixScale(malha.matrixWorld);
      const raio = RAIO / Math.max(_escala.x, _escala.y, _escala.z);
      const indice = p.proximo * 8;
      p.dados.set([_local.x, _local.y, _local.z, raio, face.normal.x, face.normal.y, face.normal.z, 0.91], indice);
      p.proximo = (p.proximo + 1) % p.capacidade;
      if (p.uniforms.pinturaQtd.value === p.capacidade) {
        p.uniforms.pinturaInicio.value = p.proximo;
        // O limite antigo pode pertencer ao carimbo que acabou de sair.
        recalcularLimites(p);
      } else {
        incluirNosLimites(p, indice);
        p.uniforms.pinturaQtd.value++;
        total++;
      }
      p.textura.needsUpdate = true;
      ultimaPosicao.copy(point);
      ultimaMalha = malha;
    },
    limpar() {
      for (const malha of pecas) {
        const p = malha.userData.pintura;
        p.proximo = 0;
        p.uniforms.pinturaQtd.value = 0;
        p.uniforms.pinturaInicio.value = 0;
        p.limites.makeEmpty();
      }
      total = 0;
      ultimaMalha = null;
    },
  };
}
