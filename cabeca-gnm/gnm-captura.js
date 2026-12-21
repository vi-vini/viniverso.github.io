/*
 * gnm-captura.js — lê um rosto filmado e transforma em animação da cabeça GNM.
 *
 * O MediaPipe Face Landmarker (Google, Apache-2.0) dá, a cada quadro, 478 pontos
 * do rosto e 52 pesos de expressão no padrão ARKit. Os pontos vão para o
 * solucionador abaixo, que acha os coeficientes de expressão do GNM e a rotação
 * da cabeça; os 52 pesos vão direto para a exportação, para bonecos com formas ARKit.
 *
 * Crédito: o solucionador (alinhamento por similaridade, mínimos quadrados com
 * ridge, orçamento por região, olhar pela íris) é porte de
 * samples/avatar_lab/gnm/FaceFit.js e FaceTracking.js do XR Blocks
 * (github.com/google/xrblocks, Apache-2.0), que portam
 * github.com/edualvarado/gnm-webcam-puppet (Apache-2.0). As constantes são as
 * medidas por eles. Licença: ver gnm-modelo.js.LICENSE.txt.
 *
 * Mudanças para o site: lê o formato esparso do viniverso (CabecaGNM.baseNosVertices),
 * processa um vídeo inteiro (não só a câmera ao vivo), aceita vídeo espelhado,
 * reamostra a fala em quadros por segundo fixos e exporta CSV do Live Link Face,
 * JSON e WAV.
 */
import {FACE_CORRESPONDENCE as CORR, REQUIRED_LANDMARKS} from './gnm-correspondencia.js';
import {eixoAnguloParaMatriz} from './gnm-modelo.js';

export const MEDIAPIPE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34';
export const MODELO_MP = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

/** As 52 formas ARKit na ordem das colunas do CSV do Live Link Face. */
export const ARKIT = ['EyeBlinkLeft', 'EyeLookDownLeft', 'EyeLookInLeft', 'EyeLookOutLeft', 'EyeLookUpLeft', 'EyeSquintLeft', 'EyeWideLeft',
  'EyeBlinkRight', 'EyeLookDownRight', 'EyeLookInRight', 'EyeLookOutRight', 'EyeLookUpRight', 'EyeSquintRight', 'EyeWideRight',
  'JawForward', 'JawRight', 'JawLeft', 'JawOpen', 'MouthClose', 'MouthFunnel', 'MouthPucker', 'MouthRight', 'MouthLeft',
  'MouthSmileLeft', 'MouthSmileRight', 'MouthFrownLeft', 'MouthFrownRight', 'MouthDimpleLeft', 'MouthDimpleRight',
  'MouthStretchLeft', 'MouthStretchRight', 'MouthRollLower', 'MouthRollUpper', 'MouthShrugLower', 'MouthShrugUpper',
  'MouthPressLeft', 'MouthPressRight', 'MouthLowerDownLeft', 'MouthLowerDownRight', 'MouthUpperUpLeft', 'MouthUpperUpRight',
  'BrowDownLeft', 'BrowDownRight', 'BrowInnerUp', 'BrowOuterUpLeft', 'BrowOuterUpRight', 'CheekPuff', 'CheekSquintLeft',
  'CheekSquintRight', 'NoseSneerLeft', 'NoseSneerRight', 'TongueOut'];
const INDICE_ARKIT = new Map(ARKIT.map((n, i) => [n.toLowerCase(), i]));
const BS = (n) => INDICE_ARKIT.get(n.toLowerCase());

// Constantes medidas no projeto de origem (ver os comentários de FaceFit.js no XR Blocks).
const IDENTIDADE = {iteracoes: 4, componentes: 24, ridge: 0.06, pesoProfundidade: 0.1, limite: 3};
const EXPRESSAO = {ridge: 0.02, pesoProfundidade: 0.1, limite: 3, suavizacao: 0.45,
  orcamento: {left_eye_region: 8, right_eye_region: 8, lower_face_region: 4, tongue: 0, pupils: 0},
  ganho: {lower_face_region: 1.35}};
const OLHAR_MAX = 0.5; // radianos
// Quadro que pede a cabeça girada mais que isso, ou a maioria dos coeficientes no limite,
// é leitura errada (rosto de lado, espelhado ao contrário, borrado): fica de fora.
const POSE_MAX = 1.2; // radianos, cerca de 70°
const SATURADOS_MAX = 0.35;
const OLHO = {esq: {iris: 468, fora: 33, dentro: 133}, dir: {iris: 473, fora: 263, dentro: 362}};

// ------------------------------------------------------------- álgebra --

/** Pontos do MediaPipe (x, y normalizados pela imagem) nos eixos do GNM. */
function pontosNoModelo(pontos, indices, aspecto, saida) {
  for (let i = 0; i < indices.length; i++) {
    const p = pontos[indices[i]];
    saida[i * 3] = p.x * aspecto;
    saida[i * 3 + 1] = -p.y;
    saida[i * 3 + 2] = -p.z * aspecto;
  }
  return saida;
}

function jacobi(m, n) {
  const v = new Float64Array(n * n);
  for (let i = 0; i < n; i++) v[i * n + i] = 1;
  for (let varrida = 0; varrida < 32; varrida++) {
    let fora = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) fora += m[p * n + q] ** 2;
    if (fora < 1e-24) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const apq = m[p * n + q];
      if (Math.abs(apq) < 1e-18) continue;
      const th = (m[q * n + q] - m[p * n + p]) / (2 * apq);
      const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const a = m[k * n + p], b = m[k * n + q]; m[k * n + p] = c * a - s * b; m[k * n + q] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = m[p * n + k], b = m[q * n + k]; m[p * n + k] = c * a - s * b; m[q * n + k] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = v[k * n + p], b = v[k * n + q]; v[k * n + p] = c * a - s * b; v[k * n + q] = s * a + c * b; }
    }
  }
  const valores = new Float64Array(n);
  for (let i = 0; i < n; i++) valores[i] = m[i * n + i];
  return {valores, vetores: v};
}

/** Similaridade que leva origem sobre destino (método de Horn, por quatérnio). */
export function ajustarSimilaridade(o, d) {
  const n = o.length / 3;
  let sx = 0, sy = 0, sz = 0, tx = 0, ty = 0, tz = 0;
  for (let i = 0; i < n; i++) { sx += o[i * 3]; sy += o[i * 3 + 1]; sz += o[i * 3 + 2]; tx += d[i * 3]; ty += d[i * 3 + 1]; tz += d[i * 3 + 2]; }
  sx /= n; sy /= n; sz /= n; tx /= n; ty /= n; tz /= n;
  const m = new Float64Array(9);
  let varO = 0;
  for (let i = 0; i < n; i++) {
    const ax = o[i * 3] - sx, ay = o[i * 3 + 1] - sy, az = o[i * 3 + 2] - sz;
    const bx = d[i * 3] - tx, by = d[i * 3 + 1] - ty, bz = d[i * 3 + 2] - tz;
    m[0] += ax * bx; m[1] += ax * by; m[2] += ax * bz; m[3] += ay * bx; m[4] += ay * by; m[5] += ay * bz; m[6] += az * bx; m[7] += az * by; m[8] += az * bz;
    varO += ax * ax + ay * ay + az * az;
  }
  const [xx, xy, xz, yx, yy, yz, zx, zy, zz] = m;
  const N = Float64Array.from([xx + yy + zz, yz - zy, zx - xz, xy - yx, yz - zy, xx - yy - zz, xy + yx, zx + xz,
    zx - xz, xy + yx, -xx + yy - zz, yz + zy, xy - yx, zx + xz, yz + zy, -xx - yy + zz]);
  const {valores, vetores} = jacobi(N, 4);
  let b = 0;
  for (let i = 1; i < 4; i++) if (valores[i] > valores[b]) b = i;
  const qw = vetores[b], qx = vetores[4 + b], qy = vetores[8 + b], qz = vetores[12 + b];
  const r = Float64Array.from([1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qw * qz), 2 * (qx * qz + qw * qy),
    2 * (qx * qy + qw * qz), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qw * qx),
    2 * (qx * qz - qw * qy), 2 * (qy * qz + qw * qx), 1 - 2 * (qx * qx + qy * qy)]);
  let alinhado = 0;
  for (let i = 0; i < n; i++) {
    const ax = o[i * 3] - sx, ay = o[i * 3 + 1] - sy, az = o[i * 3 + 2] - sz;
    alinhado += (d[i * 3] - tx) * (r[0] * ax + r[1] * ay + r[2] * az) + (d[i * 3 + 1] - ty) * (r[3] * ax + r[4] * ay + r[5] * az) + (d[i * 3 + 2] - tz) * (r[6] * ax + r[7] * ay + r[8] * az);
  }
  const escala = alinhado / Math.max(varO, 1e-12);
  const t = Float64Array.from([tx - escala * (r[0] * sx + r[1] * sy + r[2] * sz), ty - escala * (r[3] * sx + r[4] * sy + r[5] * sz), tz - escala * (r[6] * sx + r[7] * sy + r[8] * sz)]);
  return {escala, rotacao: r, translacao: t};
}

function aplicarSimilaridade(p, {escala: s, rotacao: r, translacao: t}, saida) {
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2];
    saida[i] = s * (r[0] * x + r[1] * y + r[2] * z) + t[0];
    saida[i + 1] = s * (r[3] * x + r[4] * y + r[5] * z) + t[1];
    saida[i + 2] = s * (r[6] * x + r[7] * y + r[8] * z) + t[2];
  }
  return saida;
}

function cholesky(A, b, n) {
  const L = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i * n + j];
    for (let k = 0; k < j; k++) s -= L[i * n + k] * L[j * n + k];
    if (i === j) { if (s <= 0) throw new Error('Matriz normal não é positiva definida.'); L[i * n + j] = Math.sqrt(s); } else L[i * n + j] = s / L[j * n + j];
  }
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i * n + k] * y[k]; y[i] = s / L[i * n + i]; }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= L[k * n + i] * x[k]; x[i] = s / L[i * n + i]; }
  return x;
}

function matrizParaEixoAngulo(r, o) {
  const ang = Math.acos(Math.min(1, Math.max(-1, (r[0] + r[4] + r[8] - 1) / 2))), s = Math.sin(ang);
  if (Math.abs(s) < 1e-6) { o[0] = o[1] = o[2] = 0; return o; }
  const k = ang / (2 * s);
  o[0] = (r[7] - r[5]) * k; o[1] = (r[2] - r[6]) * k; o[2] = (r[3] - r[1]) * k;
  return o;
}

/** Matriz normal com ridge proporcional ao traço. */
function normal(design, pesos, linhas, dim, ridge) {
  const N = new Float64Array(dim * dim);
  for (let l = 0; l < linhas; l++) {
    const w = pesos[l], o = l * dim;
    for (let a = 0; a < dim; a++) {
      const wa = w * design[o + a];
      if (wa === 0) continue;
      for (let b = a; b < dim; b++) N[a * dim + b] += wa * design[o + b];
    }
  }
  let traco = 0;
  for (let a = 0; a < dim; a++) { for (let b = 0; b < a; b++) N[a * dim + b] = N[b * dim + a]; traco += N[a * dim + a]; }
  const lambda = (ridge * traco) / dim;
  for (let a = 0; a < dim; a++) N[a * dim + a] += lambda;
  return N;
}

function pesosEixos(n, z) {
  const w = new Float64Array(n * 3);
  for (let i = 0; i < n; i++) { w[i * 3] = 1; w[i * 3 + 1] = 1; w[i * 3 + 2] = z; }
  return w;
}

// ---------------------------------------------------------- solucionadores --

/** Formato do rosto (primeiros 24 componentes de identidade) a partir de um quadro. */
export function ajustarIdentidade(cab, pontos, aspecto, o = {}) {
  const {iteracoes, componentes, ridge, pesoProfundidade, limite} = {...IDENTIDADE, ...o};
  const ativos = [];
  for (let i = 0; i < CORR.count; i++) if (CORR.rigid[i]) ativos.push(i);
  const n = ativos.length, linhas = n * 3;
  const comps = Array.from({length: Math.min(componentes, cab.dimId)}, (_, k) => k);
  const dim = comps.length;
  const design = cab.baseNosVertices('id', comps, ativos.map((i) => CORR.vertices[i]));
  const base = new Float64Array(linhas);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) base[i * 3 + a] = CORR.reference[ativos[i] * 3 + a];
  const pesos = pesosEixos(n, pesoProfundidade);
  const N = normal(design, pesos, linhas, dim, ridge);
  const obs = pontosNoModelo(pontos, Uint16Array.from(ativos, (i) => CORR.landmarks[i]), aspecto, new Float64Array(linhas));
  const coef = new Float64Array(dim), atual = new Float64Array(linhas), alinh = new Float64Array(linhas), rhs = new Float64Array(dim);
  const forma = (c) => {
    atual.set(base);
    for (let k = 0; k < dim; k++) if (c[k]) for (let l = 0; l < linhas; l++) atual[l] += c[k] * design[l * dim + k];
  };
  for (let it = 0; it < iteracoes; it++) {
    forma(coef);
    aplicarSimilaridade(obs, ajustarSimilaridade(obs, atual), alinh);
    rhs.fill(0);
    for (let l = 0; l < linhas; l++) {
      const alvo = pesos[l] * (alinh[l] - base[l]);
      for (let a = 0; a < dim; a++) rhs[a] += design[l * dim + a] * alvo;
    }
    const x = cholesky(N, rhs, dim);
    for (let k = 0; k < dim; k++) coef[k] = Math.max(-limite, Math.min(limite, x[k]));
  }
  forma(coef);
  aplicarSimilaridade(obs, ajustarSimilaridade(obs, atual), alinh);
  let soma = 0;
  for (let l = 0; l < linhas; l++) soma += ((alinh[l] - atual[l]) * 1000) ** 2;
  const identidade = new Float32Array(cab.dimId);
  for (let k = 0; k < dim; k++) identidade[comps[k]] = coef[k];
  return {identidade, rms: Math.sqrt((soma * 3) / linhas)};
}

/** Expressão e rotação da cabeça a cada quadro, com orçamento de componentes por região. */
export class Redirecionador {
  constructor(cab, o = {}) {
    this.op = {...EXPRESSAO, ...o};
    const n = CORR.count;
    this.cab = cab;
    this.rigidos = [];
    for (let i = 0; i < n; i++) if (CORR.rigid[i]) this.rigidos.push(i);
    this.indTodos = CORR.landmarks;
    this.indRigidos = Uint16Array.from(this.rigidos, (i) => CORR.landmarks[i]);
    // componentes ativos: o começo de cada região, até o orçamento
    const ativos = [], ganho = [];
    for (const b of cab.meta.blocks.expression) {
      const [ini, fim] = b.range;
      const usar = Math.min(this.op.orcamento[b.name] ?? fim - ini, fim - ini);
      for (let k = ini; k < ini + usar; k++) { ativos.push(k); ganho.push(this.op.ganho[b.name] ?? 1); }
    }
    this.ativos = Uint16Array.from(ativos);
    this.ganho = Float64Array.from(ganho);
    this.dim = ativos.length;
    this.linhas = n * 3;
    this.design = cab.baseNosVertices('ex', ativos, Array.from(CORR.vertices));
    this.pesos = pesosEixos(n, this.op.pesoProfundidade);
    this.N = normal(this.design, this.pesos, this.linhas, this.dim, this.op.ridge);
    this._base = new Float64Array(this.linhas);
    this._baseRig = new Float64Array(this.rigidos.length * 3);
    this._obs = new Float64Array(this.linhas);
    this._obsRig = new Float64Array(this.rigidos.length * 3);
    this._alinh = new Float64Array(this.linhas);
    this._rhs = new Float64Array(this.dim);
    this.expr = new Float32Array(this.dim);
    this.rot = new Float32Array(3);
    this._comecou = false;
    this.definirIdentidade(null);
  }

  definirIdentidade(identidade) {
    this._base.set(CORR.reference);
    if (identidade) {
      const comps = [];
      for (let k = 0; k < identidade.length; k++) if (identidade[k]) comps.push(k);
      if (comps.length) {
        const D = this.cab.baseNosVertices('id', comps, Array.from(CORR.vertices)), d = comps.length;
        for (let l = 0; l < this.linhas; l++) for (let c = 0; c < d; c++) this._base[l] += identidade[comps[c]] * D[l * d + c];
      }
    }
    this.rigidos.forEach((i, j) => { for (let a = 0; a < 3; a++) this._baseRig[j * 3 + a] = this._base[i * 3 + a]; });
  }

  reiniciar() { this._comecou = false; this.expr.fill(0); this.rot.fill(0); }

  /** Devolve {expr, rot}, ou null se o quadro não parece um rosto possível. */
  resolver(pontos, aspecto) {
    if (pontos.length < REQUIRED_LANDMARKS) throw new Error('O quadro tem menos pontos que o esperado.');
    pontosNoModelo(pontos, this.indTodos, aspecto, this._obs);
    pontosNoModelo(pontos, this.indRigidos, aspecto, this._obsRig);
    // alinha só pelos pontos fixos no crânio, para a boca aberta não puxar a pose
    const T = ajustarSimilaridade(this._obsRig, this._baseRig);
    const r = T.rotacao, inv = Float64Array.from([r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]]);
    const rot = matrizParaEixoAngulo(inv, new Float32Array(3));
    if (Math.hypot(rot[0], rot[1], rot[2]) > POSE_MAX) return null;
    aplicarSimilaridade(this._obs, T, this._alinh);
    const dim = this.dim, rhs = this._rhs;
    rhs.fill(0);
    for (let l = 0; l < this.linhas; l++) {
      const alvo = this.pesos[l] * (this._alinh[l] - this._base[l]);
      if (alvo === 0) continue;
      for (let a = 0; a < dim; a++) rhs[a] += this.design[l * dim + a] * alvo;
    }
    const x = cholesky(this.N, rhs, dim);
    const {limite, suavizacao} = this.op, alfa = this._comecou ? 1 - suavizacao : 1;
    let saturados = 0;
    for (let k = 0; k < dim; k++) if (Math.abs(x[k] * this.ganho[k]) >= limite) saturados++;
    if (saturados > dim * SATURADOS_MAX) return null;
    for (let k = 0; k < dim; k++) {
      const v = Math.max(-limite, Math.min(limite, x[k] * this.ganho[k]));
      this.expr[k] += (v - this.expr[k]) * alfa;
    }
    for (let i = 0; i < 3; i++) this.rot[i] += (rot[i] - this.rot[i]) * alfa;
    this._comecou = true;
    return {expr: this.expr, rot: this.rot};
  }
}

/** Íris em relação aos cantos do olho: x para a direita da imagem, y para baixo. */
function olharDoOlho(p, o) {
  const iris = p[o.iris], fora = p[o.fora], dentro = p[o.dentro];
  const mx = (fora.x + dentro.x) / 2, my = (fora.y + dentro.y) / 2;
  const meia = Math.hypot(fora.x - dentro.x, fora.y - dentro.y) / 2 || 1;
  return {x: (iris.x - mx) / meia, y: (iris.y - my) / (meia * 0.5)};
}

/**
 * Para onde a pessoa olha, de -1 a 1: x positivo é para a esquerda dela (que no
 * vídeo fica à direita da imagem), y positivo é para cima. Mistura a posição da
 * íris com os pesos eyeLook* do MediaPipe; na vertical a íris engana (a pálpebra
 * cobre), então vale mais o peso.
 */
function olharDoRosto(pts, bs) {
  const e = olharDoOlho(pts, OLHO.esq), d = olharDoOlho(pts, OLHO.dir);
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  const irisX = clamp((e.x + d.x) / 2), irisY = clamp(-(e.y + d.y) / 2);
  const b = (n) => bs[BS(n)] || 0;
  const pesoX = ((b('EyeLookOutLeft') - b('EyeLookInLeft')) + (b('EyeLookInRight') - b('EyeLookOutRight'))) / 2;
  const pesoY = ((b('EyeLookUpLeft') - b('EyeLookDownLeft')) + (b('EyeLookUpRight') - b('EyeLookDownRight'))) / 2;
  return {x: clamp(0.5 * irisX + 0.5 * pesoX), y: clamp(0.3 * irisY + 0.7 * pesoY)};
}

// --------------------------------------------------------------- MediaPipe --

let _mp = null;
/** Carrega o MediaPipe uma vez (wasm do jsdelivr, modelo do Google: cerca de 15 MB). */
export function carregarMediaPipe(aoStatus) {
  if (!_mp) {
    _mp = (async () => {
      aoStatus?.('Baixando o leitor de rosto (MediaPipe)…');
      const {FaceLandmarker, FilesetResolver} = await import(`${MEDIAPIPE}/vision_bundle.mjs`);
      const arquivos = await FilesetResolver.forVisionTasks(`${MEDIAPIPE}/wasm`);
      const op = (delegate) => ({baseOptions: {modelAssetPath: MODELO_MP, delegate}, runningMode: 'VIDEO', numFaces: 1,
        outputFaceBlendshapes: true, outputFacialTransformationMatrixes: false});
      try { return {lm: await FaceLandmarker.createFromOptions(arquivos, op('GPU')), gpu: true}; }
      catch { return {lm: await FaceLandmarker.createFromOptions(arquivos, op('CPU')), gpu: false}; }
    })();
    _mp.catch(() => { _mp = null; });
  }
  return _mp;
}

let _relogio = 0; // o MediaPipe exige tempos sempre crescentes, mesmo entre vídeos

/**
 * Passa o vídeo inteiro pelo leitor de rosto. O vídeo toca mudo (em meia velocidade
 * se o aparelho for lento) e cada quadro mostrado é desenhado numa tela nossa e lido.
 * Desenhar antes garante o tamanho certo (vídeo de celular em pé) e permite
 * desvirar um vídeo espelhado na imagem, que é onde o espelho precisa ser desfeito.
 * Devolve {quadros, duracao, largura, altura, ativos, identidade, descartados}.
 */
export async function analisarVideo(video, cab, {espelhar = false, copiarRosto = false, aoProgresso, sinal, aoStatus} = {}) {
  const {lm} = await carregarMediaPipe(aoStatus);
  if (video.readyState < 1) await new Promise((r, e) => { video.onloadedmetadata = r; video.onerror = () => e(new Error('O navegador não abriu este vídeo.')); });
  // vídeo gravado no navegador (webm) costuma vir sem duração: pular para o fim faz o navegador medir
  if (!Number.isFinite(video.duration)) {
    await new Promise((r) => {
      const ver = () => { if (Number.isFinite(video.duration)) { video.removeEventListener('durationchange', ver); r(); } };
      video.addEventListener('durationchange', ver);
      video.currentTime = 1e7;
      setTimeout(r, 4000);
    });
  }
  const largura = video.videoWidth, altura = video.videoHeight;
  const duracao = video.duration;
  if (!largura || !Number.isFinite(duracao)) throw new Error('Não deu para ler o tamanho ou a duração do vídeo.');
  const esc = Math.min(1, 960 / Math.max(largura, altura));
  const tela = document.createElement('canvas');
  tela.width = Math.round(largura * esc); tela.height = Math.round(altura * esc);
  const ctx = tela.getContext('2d');
  if (espelhar) { ctx.translate(tela.width, 0); ctx.scale(-1, 1); }
  const aspecto = tela.width / tela.height;
  let descartados = 0;
  const red = new Redirecionador(cab);
  let identidade = null, rmsId = null;
  const quadros = [];
  const olharS = {x: 0, y: 0};
  let tempos = 0, nTempos = 0;

  video.muted = true;
  video.loop = false;
  video.playbackRate = 0.5;
  video.currentTime = 0;
  await new Promise((r) => { if (video.seeking) video.onseeked = r; else r(); });
  const base = _relogio + 100;

  const ler = (t) => {
    if (sinal?.aborted) return;
    const ts = base + t * 1000;
    if (ts <= _relogio) return;
    _relogio = ts;
    const t0 = performance.now();
    ctx.drawImage(video, 0, 0, tela.width, tela.height);
    const res = lm.detectForVideo(tela, ts);
    const pts = res.faceLandmarks?.[0];
    if (!pts || pts.length < REQUIRED_LANDMARKS) { quadros.push({t, ok: false}); return; }
    const sol = red.resolver(pts, aspecto);
    if (!sol) { descartados++; quadros.push({t, ok: false}); return; }
    if (copiarRosto && !identidade) {
      const f = ajustarIdentidade(cab, pts, aspecto);
      identidade = f.identidade; rmsId = f.rms;
      red.definirIdentidade(identidade);
    }
    const {expr, rot} = sol;
    const bs = new Float32Array(52);
    for (const c of res.faceBlendshapes?.[0]?.categories ?? []) {
      const i = INDICE_ARKIT.get(c.categoryName.toLowerCase());
      if (i !== undefined) bs[i] = c.score;
    }
    const g = olharDoRosto(pts, bs);
    olharS.x += (g.x - olharS.x) * 0.35; olharS.y += (g.y - olharS.y) * 0.35;
    quadros.push({t, ok: true, ex: Float32Array.from(expr), rot: Float32Array.from(rot), olhar: [olharS.x * OLHAR_MAX, olharS.y * OLHAR_MAX], bs});
    tempos += performance.now() - t0; nTempos++;
    // aparelho rápido: passa a ler em velocidade normal
    if (nTempos === 20 && tempos / nTempos < 25) video.playbackRate = 1;
    aoProgresso?.(t / duracao, quadros);
  };

  await new Promise((resolve, reject) => {
    const fim = () => { video.onended = null; resolve(); };
    video.onended = fim;
    sinal?.addEventListener('abort', () => { video.pause(); fim(); }, {once: true});
    if ('requestVideoFrameCallback' in video) {
      const cada = (_agora, meta) => { try { ler(meta.mediaTime); } catch (e) { video.pause(); reject(e); return; } if (!video.ended && !sinal?.aborted) video.requestVideoFrameCallback(cada); };
      video.requestVideoFrameCallback(cada);
    } else {
      let ult = -1;
      const cada = () => { if (video.currentTime !== ult) { ult = video.currentTime; try { ler(ult); } catch (e) { video.pause(); reject(e); return; } } if (!video.ended && !sinal?.aborted) requestAnimationFrame(cada); };
      requestAnimationFrame(cada);
    }
    video.play().catch(reject);
  });
  video.pause();
  video.playbackRate = 1;
  return {quadros, duracao, largura, altura, ativos: red.ativos, identidade, rmsId, descartados};
}

// ------------------------------------------------------------ fala pronta --

/** Reamostra os quadros lidos em fps fixo; quadro sem rosto vira o vizinho mais próximo. */
export function uniformizar(take, fps) {
  const ok = take.quadros.filter((q) => q.ok);
  if (!ok.length) throw new Error('O rosto não apareceu em nenhum quadro do vídeo.');
  const n = Math.max(2, Math.round(take.duracao * fps) + 1), nA = take.ativos.length;
  const u = {fps, n, duracao: (n - 1) / fps, ativos: take.ativos, ex: new Float32Array(n * nA), rot: new Float32Array(n * 3), olhar: new Float32Array(n * 2), bs: new Float32Array(n * 52)};
  let j = 0;
  for (let i = 0; i < n; i++) {
    const t = i / fps;
    while (j < ok.length - 2 && ok[j + 1].t <= t) j++;
    const a = ok[j], b = ok[Math.min(j + 1, ok.length - 1)];
    const f = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
    const mix = (x, y) => x + (y - x) * f;
    for (let k = 0; k < nA; k++) u.ex[i * nA + k] = mix(a.ex[k], b.ex[k]);
    for (let k = 0; k < 3; k++) u.rot[i * 3 + k] = mix(a.rot[k], b.rot[k]);
    u.olhar[i * 2] = mix(a.olhar[0], b.olhar[0]); u.olhar[i * 2 + 1] = mix(a.olhar[1], b.olhar[1]);
    for (let k = 0; k < 52; k++) u.bs[i * 52 + k] = mix(a.bs[k], b.bs[k]);
  }
  return u;
}

/** Valores num instante t (segundos), interpolando entre quadros. */
export function amostrar(u, t, saida) {
  const x = Math.max(0, Math.min(u.n - 1, t * u.fps)), i = Math.min(u.n - 2, Math.floor(x)), f = x - i, nA = u.ativos.length;
  for (let k = 0; k < nA; k++) saida.ex[k] = u.ex[i * nA + k] * (1 - f) + u.ex[(i + 1) * nA + k] * f;
  for (let k = 0; k < 3; k++) saida.rot[k] = u.rot[i * 3 + k] * (1 - f) + u.rot[(i + 1) * 3 + k] * f;
  for (let k = 0; k < 2; k++) saida.olhar[k] = u.olhar[i * 2 + k] * (1 - f) + u.olhar[(i + 1) * 2 + k] * f;
  return saida;
}

/** Guinada, arfagem e rolagem (radianos, ordem YXZ) a partir de eixo-ângulo. */
export function eixoAnguloParaYPR(x, y, z) {
  const r = eixoAnguloParaMatriz(x, y, z, new Float32Array(9));
  return [Math.atan2(r[2], r[8]), Math.asin(-Math.max(-1, Math.min(1, r[5]))), Math.atan2(r[3], r[4])];
}

function codigoDeTempo(i, fps) {
  const s = Math.floor(i / fps), q = i % fps, p = (v) => String(v).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(q)}.000`;
}

/** CSV no formato do app Live Link Face (Faceit no Blender, Unreal e outros). */
export function csvLiveLinkFace(u) {
  const linhas = ['Timecode,BlendShapeCount,' + ARKIT.join(',') + ',HeadYaw,HeadPitch,HeadRoll,LeftEyeYaw,LeftEyePitch,LeftEyeRoll,RightEyeYaw,RightEyePitch,RightEyeRoll'];
  for (let i = 0; i < u.n; i++) {
    const bs = Array.from(u.bs.subarray(i * 52, i * 52 + 52), (v) => v.toFixed(6));
    const [yaw, pitch, roll] = eixoAnguloParaYPR(u.rot[i * 3], u.rot[i * 3 + 1], u.rot[i * 3 + 2]);
    const ox = u.olhar[i * 2], oy = u.olhar[i * 2 + 1];
    const cab = [yaw, pitch, roll, ox, oy, 0, ox, oy, 0].map((v) => v.toFixed(6));
    linhas.push(`${codigoDeTempo(i, u.fps)},61,${bs.join(',')},${cab.join(',')}`);
  }
  return linhas.join('\n') + '\n';
}

/** JSON para tocar no three.js num boneco com morph targets de nomes ARKit (ou na cabeça GNM). */
export function jsonFala(u) {
  const r3 = (v) => Math.round(v * 1000) / 1000, nA = u.ativos.length;
  const quadros = [];
  for (let i = 0; i < u.n; i++) {
    quadros.push({
      arkit: Array.from(u.bs.subarray(i * 52, i * 52 + 52), r3),
      cabeca: eixoAnguloParaYPR(u.rot[i * 3], u.rot[i * 3 + 1], u.rot[i * 3 + 2]).map(r3),
      olhos: [r3(u.olhar[i * 2]), r3(u.olhar[i * 2 + 1])],
      gnm: Array.from(u.ex.subarray(i * nA, i * nA + nA), r3),
    });
  }
  return JSON.stringify({
    formato: 'viniverso-fala-1', fps: u.fps, duracao: r3(u.duracao),
    explicacao: 'arkit: pesos 0..1 das 52 formas ARKit (nomes em formas_arkit). cabeca: guinada, arfagem, rolagem em radianos. olhos: guinada e arfagem em radianos. gnm: coeficientes de expressão do GNM, componentes em gnm_componentes.',
    formas_arkit: ARKIT, gnm_componentes: Array.from(u.ativos), quadros,
  });
}

/** WAV PCM 16 bits a partir de um AudioBuffer. */
export function wav(audio) {
  const canais = Math.min(2, audio.numberOfChannels), taxa = audio.sampleRate, n = audio.length;
  const dados = new DataView(new ArrayBuffer(44 + n * canais * 2));
  const txt = (o, s) => { for (let i = 0; i < s.length; i++) dados.setUint8(o + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); dados.setUint32(4, 36 + n * canais * 2, true); txt(8, 'WAVE'); txt(12, 'fmt ');
  dados.setUint32(16, 16, true); dados.setUint16(20, 1, true); dados.setUint16(22, canais, true); dados.setUint32(24, taxa, true);
  dados.setUint32(28, taxa * canais * 2, true); dados.setUint16(32, canais * 2, true); dados.setUint16(34, 16, true);
  txt(36, 'data'); dados.setUint32(40, n * canais * 2, true);
  const ch = Array.from({length: canais}, (_, c) => audio.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < canais; c++, o += 2) {
    const v = Math.max(-1, Math.min(1, ch[c][i]));
    dados.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true);
  }
  return dados.buffer;
}
