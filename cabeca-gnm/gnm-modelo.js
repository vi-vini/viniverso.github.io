/*
 * gnm-modelo.js — cabeça paramétrica GNM para o viniverso (sem dependências).
 *
 * Crédito: a matemática do modelo (bases de identidade e expressão, juntas e
 * skinning linear) segue o GNMModel.js e o SemanticSampler.js do XR Blocks
 * (github.com/google/xrblocks, samples/avatar_lab/gnm, Apache-2.0), que portam
 * gnm/shape/gnm_common.py do GNM (github.com/google/GNM, Apache-2.0).
 * Os dados vêm de github.com/xrblocks/assets-gnm (Apache-2.0).
 * Licença: ver gnm-modelo.js.LICENSE.txt.
 *
 * Mudanças para o site: formato esparso comprimido (.gnms.gz, só os vértices
 * que cada bloco mexe), modo leve com menos componentes, amostrador em
 * float16 e cálculo dos alvos de expressão para a GPU (morph targets).
 *
 *   base   = molde + Σ identidade_i · B_i            (CPU, incremental)
 *   alvo_k = Σ expressão_k,j · E_j                    (CPU, uma vez por alvo)
 *   final  = skinning(base + Σ peso_k · alvo_k)       (GPU, a cada quadro)
 */

const TIPOS = {float32: Float32Array, int8: Int8Array, uint8: Uint8Array, uint16: Uint16Array, int32: Int32Array};

/** Baixa um arquivo mostrando o progresso e descomprime se for gzip. */
export async function baixar(url, aoProgresso) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Não consegui baixar ${url} (${r.status})`);
  const total = Number(r.headers.get('Content-Length')) || 0;
  let dados;
  if (r.body && r.body.getReader) {
    const leitor = r.body.getReader();
    const partes = [];
    let recebido = 0;
    for (;;) {
      const {done, value} = await leitor.read();
      if (done) break;
      partes.push(value);
      recebido += value.length;
      if (aoProgresso) aoProgresso(recebido, total);
    }
    dados = new Uint8Array(recebido);
    let o = 0;
    for (const p of partes) { dados.set(p, o); o += p.length; }
  } else {
    dados = new Uint8Array(await r.arrayBuffer());
  }
  // O servidor pode já ter descomprimido (Content-Encoding): só abre se for gzip.
  if (dados[0] === 0x1f && dados[1] === 0x8b) return await gunzip(dados);
  // .zip com um arquivo só (a prévia no Claude guarda os dados assim)
  if (dados[0] === 0x50 && dados[1] === 0x4b && dados[2] === 3 && dados[3] === 4) {
    const {unzipSync} = await import('three/addons/libs/fflate.module.js');
    const arquivos = Object.values(unzipSync(dados));
    if (arquivos.length !== 1) throw new Error('O .zip devia ter um arquivo só.');
    const a = arquivos[0];
    return a.buffer.slice(a.byteOffset, a.byteOffset + a.byteLength);
  }
  return dados.buffer;
}

async function gunzip(bytes) {
  if (typeof DecompressionStream !== 'undefined') {
    const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(fluxo).arrayBuffer();
  }
  // Navegadores antigos (iOS < 16.4): fflate que vem com o three.js.
  const {gunzipSync} = await import('three/addons/libs/fflate.module.js');
  return gunzipSync(bytes).buffer;
}

/** Lê o contêiner 'GNMW': 4 bytes mágicos, versão, tamanho do JSON, JSON, seções. */
export function lerConteiner(buffer) {
  const v = new DataView(buffer);
  const magico = String.fromCharCode(v.getUint8(0), v.getUint8(1), v.getUint8(2), v.getUint8(3));
  if (magico !== 'GNMW') throw new Error('Arquivo não é um contêiner GNMW.');
  if (v.getUint32(4, true) !== 1) throw new Error('Versão de contêiner desconhecida.');
  const n = v.getUint32(8, true);
  const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 12, n)));
  const base = 12 + n;
  const secoes = {};
  for (const s of cab.sections) {
    const T = TIPOS[s.dtype];
    secoes[s.name] = new T(buffer, base + s.offset, s.byteLength / T.BYTES_PER_ELEMENT);
  }
  return {meta: cab.meta, secoes};
}

function lerBlocos(meta, S, tipo) {
  return meta.blocks[tipo].map((b) => ({
    nome: b.name,
    verts: S[b.key + '_verts'],
    basis: S[b.key + '_basis'],
    escalas: S[b.key + '_scales'],
    indice: S[b.key + '_index'],
    n: b.count,
    nv: b.verts,
    faixa: b.range,
  }));
}

export class CabecaGNM {
  constructor(meta, S) {
    this.meta = meta;
    this.V = meta.numVertices;
    this.numJuntas = meta.numJoints;
    this.dimId = meta.identityDim;
    this.dimEx = meta.expressionDim;
    this.molde = S.template;
    this.triangulos = S.triangles;
    this.pesosPele = S.skin_weights; // V × 4, já intercalado
    this.juntasMolde = S.template_joints;
    this.pais = S.joint_parents;
    this.material = S.material_id;
    this.componente = S.component_id;
    this.juntaIdBase = S.joint_identity_basis; // K × 4 × 3
    this.juntaIdIndice = S.joint_identity_index;
    this.blocosId = lerBlocos(meta, S, 'identity');
    this.blocosEx = lerBlocos(meta, S, 'expression');
    this.compId = this.blocosId.reduce((s, b) => s + b.n, 0);
    this.compEx = this.blocosEx.reduce((s, b) => s + b.n, 0);
    // onde fica cada componente de identidade (índice completo → bloco, posição)
    this._ondeId = new Int32Array(this.dimId).fill(-1);
    this.blocosId.forEach((b, bi) => b.indice.forEach((full, k) => { this._ondeId[full] = (bi << 16) | k; }));
    this._ondeEx = new Int32Array(this.dimEx).fill(-1);
    this.blocosEx.forEach((b, bi) => b.indice.forEach((full, k) => { this._ondeEx[full] = (bi << 16) | k; }));

    const v3 = this.V * 3;
    this.identidade = new Float32Array(this.dimId);
    this._somaId = new Float32Array(v3);
    this.base = new Float32Array(v3);
    this.juntas = new Float32Array(this.numJuntas * 3);
    this._passos = 0;
    this._atualizaBase();
  }

  static async carregar(url, aoProgresso) {
    const buf = await baixar(url, aoProgresso);
    const {meta, secoes} = lerConteiner(buf);
    return new CabecaGNM(meta, secoes);
  }

  _soma(destino, b, k, f) {
    if (f === 0) return;
    const nv = b.nv, vs = b.verts, B = b.basis;
    let o = k * nv * 3;
    for (let i = 0; i < nv; i++, o += 3) {
      const d = vs[i] * 3;
      destino[d] += B[o] * f;
      destino[d + 1] += B[o + 1] * f;
      destino[d + 2] += B[o + 2] * f;
    }
  }

  _atualizaBase() {
    const b = this.base, m = this.molde, s = this._somaId;
    for (let i = 0; i < b.length; i++) b[i] = m[i] + s[i];
    const j = this.juntas;
    j.set(this.juntasMolde);
    const K = this.juntaIdIndice.length, J3 = this.numJuntas * 3;
    for (let k = 0; k < K; k++) {
      const c = this.identidade[this.juntaIdIndice[k]];
      if (c === 0) continue;
      for (let q = 0; q < J3; q++) j[q] += this.juntaIdBase[k * J3 + q] * c;
    }
  }

  /** Troca o vetor de identidade inteiro (253 números). */
  definirIdentidade(vetor) {
    this.identidade.set(vetor);
    this._somaId.fill(0);
    for (const b of this.blocosId) {
      for (let k = 0; k < b.n; k++) this._soma(this._somaId, b, k, vetor[b.indice[k]] * b.escalas[k]);
    }
    this._passos = 0;
    this._atualizaBase();
  }

  /** Muda um componente (rápido: só soma a diferença). */
  definirComponenteId(indice, valor) {
    const delta = valor - this.identidade[indice];
    if (delta === 0) return;
    this.identidade[indice] = valor;
    const onde = this._ondeId[indice];
    if (onde >= 0) {
      const b = this.blocosId[onde >> 16], k = onde & 0xffff;
      this._soma(this._somaId, b, k, delta * b.escalas[k]);
    }
    // de tempos em tempos refaz a soma inteira para não acumular erro de arredondamento
    if (++this._passos > 1500) return this.definirIdentidade(this.identidade);
    this._atualizaBase();
  }

  /**
   * Valores da base (já com a escala) só nos vértices pedidos, para o ajuste ao rosto filmado.
   * tipo 'id' ou 'ex'; linhas = vértice × 3 + eixo, colunas = componentes (índices completos).
   * Componente que este arquivo não tem (modo leve) fica com coluna zero.
   */
  baseNosVertices(tipo, componentes, vertices) {
    const blocos = tipo === 'id' ? this.blocosId : this.blocosEx;
    const onde = tipo === 'id' ? this._ondeId : this._ondeEx;
    const dim = componentes.length;
    const saida = new Float64Array(vertices.length * 3 * dim);
    componentes.forEach((full, c) => {
      const o = onde[full];
      if (o < 0) return;
      const b = blocos[o >> 16], k = o & 0xffff, mapa = this._mapaVertices(b);
      const esc = b.escalas[k], ini = k * b.nv * 3;
      for (let i = 0; i < vertices.length; i++) {
        const l = mapa[vertices[i]];
        if (l < 0) continue;
        for (let a = 0; a < 3; a++) saida[(i * 3 + a) * dim + c] = b.basis[ini + l * 3 + a] * esc;
      }
    });
    return saida;
  }

  temComponente(tipo, full) { return (tipo === 'id' ? this._ondeId : this._ondeEx)[full] >= 0; }

  _mapaVertices(b) {
    if (!b._mapa) {
      b._mapa = new Int32Array(this.V).fill(-1);
      for (let i = 0; i < b.nv; i++) b._mapa[b.verts[i]] = i;
    }
    return b._mapa;
  }

  /** Deslocamento dos vértices para um vetor de expressão (383 números). */
  deltaExpressao(vetor, saida = new Float32Array(this.V * 3)) {
    saida.fill(0);
    for (const b of this.blocosEx) {
      for (let k = 0; k < b.n; k++) this._soma(saida, b, k, vetor[b.indice[k]] * b.escalas[k]);
    }
    return saida;
  }

  /**
   * Posição final na CPU (para exportar e para conferir a GPU).
   * rotacoes: Float32Array(4×3) eixo-ângulo locais; translacao: [x,y,z].
   */
  calcular(deltaEx, rotacoes, translacao, saida = new Float32Array(this.V * 3)) {
    const J = this.numJuntas, jb = this.juntas, pais = this.pais;
    const R = new Float32Array(J * 9), T = new Float32Array(J * 3), loc = new Float32Array(9);
    for (let j = 0; j < J; j++) {
      eixoAnguloParaMatriz(rotacoes[j * 3], rotacoes[j * 3 + 1], rotacoes[j * 3 + 2], loc);
      if (pais[j] < 0) {
        R.set(loc, 0);
        for (let q = 0; q < 3; q++) T[j * 3 + q] = jb[j * 3 + q] + (translacao ? translacao[q] : 0);
      } else {
        const p = pais[j], po = p * 9, jo = j * 9;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
          R[jo + r * 3 + c] = R[po + r * 3] * loc[c] + R[po + r * 3 + 1] * loc[3 + c] + R[po + r * 3 + 2] * loc[6 + c];
        }
        const lx = jb[j * 3] - jb[p * 3], ly = jb[j * 3 + 1] - jb[p * 3 + 1], lz = jb[j * 3 + 2] - jb[p * 3 + 2];
        for (let r = 0; r < 3; r++) T[j * 3 + r] = R[po + r * 3] * lx + R[po + r * 3 + 1] * ly + R[po + r * 3 + 2] * lz + T[p * 3 + r];
      }
    }
    const S = new Float32Array(J * 3); // t − R·j_bind
    for (let j = 0; j < J; j++) for (let r = 0; r < 3; r++) {
      S[j * 3 + r] = T[j * 3 + r] - (R[j * 9 + r * 3] * jb[j * 3] + R[j * 9 + r * 3 + 1] * jb[j * 3 + 1] + R[j * 9 + r * 3 + 2] * jb[j * 3 + 2]);
    }
    const V = this.V, base = this.base, w = this.pesosPele;
    for (let v = 0; v < V; v++) {
      const px = base[v * 3] + (deltaEx ? deltaEx[v * 3] : 0);
      const py = base[v * 3 + 1] + (deltaEx ? deltaEx[v * 3 + 1] : 0);
      const pz = base[v * 3 + 2] + (deltaEx ? deltaEx[v * 3 + 2] : 0);
      let ox = 0, oy = 0, oz = 0;
      for (let j = 0; j < J; j++) {
        const p = w[v * 4 + j];
        if (p === 0) continue;
        const jo = j * 9;
        ox += p * (R[jo] * px + R[jo + 1] * py + R[jo + 2] * pz + S[j * 3]);
        oy += p * (R[jo + 3] * px + R[jo + 4] * py + R[jo + 5] * pz + S[j * 3 + 1]);
        oz += p * (R[jo + 6] * px + R[jo + 7] * py + R[jo + 8] * pz + S[j * 3 + 2]);
      }
      saida[v * 3] = ox; saida[v * 3 + 1] = oy; saida[v * 3 + 2] = oz;
    }
    return saida;
  }
}

/** Normais suaves por vértice (média ponderada pela área). */
export function calcularNormais(pos, tri, saida = new Float32Array(pos.length)) {
  saida.fill(0);
  for (let t = 0; t < tri.length; t += 3) {
    const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3;
    const e1x = pos[b] - pos[a], e1y = pos[b + 1] - pos[a + 1], e1z = pos[b + 2] - pos[a + 2];
    const e2x = pos[c] - pos[a], e2y = pos[c + 1] - pos[a + 1], e2z = pos[c + 2] - pos[a + 2];
    const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    saida[a] += nx; saida[a + 1] += ny; saida[a + 2] += nz;
    saida[b] += nx; saida[b + 1] += ny; saida[b + 2] += nz;
    saida[c] += nx; saida[c + 1] += ny; saida[c + 2] += nz;
  }
  for (let i = 0; i < saida.length; i += 3) {
    const l = Math.hypot(saida[i], saida[i + 1], saida[i + 2]) || 1;
    saida[i] /= l; saida[i + 1] /= l; saida[i + 2] /= l;
  }
  return saida;
}

/** Rodrigues, igual a gnm_common.axis_angle_to_rotation_matrix. */
export function eixoAnguloParaMatriz(x, y, z, o) {
  const ang = Math.sqrt(Math.max(x * x + y * y + z * z, 1e-8));
  const ax = x / ang, ay = y / ang, az = z / ang;
  const s = Math.sin(ang), c = Math.cos(ang), t = 1 - c;
  o[0] = c + t * ax * ax; o[1] = t * ax * ay - s * az; o[2] = t * ax * az + s * ay;
  o[3] = t * ax * ay + s * az; o[4] = c + t * ay * ay; o[5] = t * ay * az - s * ax;
  o[6] = t * ax * az - s * ay; o[7] = t * ay * az + s * ax; o[8] = c + t * az * az;
  return o;
}

// ------------------------------------------------------------ amostrador --

/** Gerador pseudoaleatório (mulberry32) para resultados repetíveis. */
export function criarSorteio(semente) {
  let e = semente >>> 0;
  return () => {
    e = (e + 0x6d2b79f5) >>> 0;
    let t = e;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normal(rng) {
  let u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

function meioParaFloat(h) {
  const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 0x1f, f = h & 0x3ff;
  if (e === 0) return s * f * 2 ** -24;
  if (e === 31) return f ? NaN : s * Infinity;
  return s * (1 + f / 1024) * 2 ** (e - 15);
}

class Decodificador {
  constructor(camadas, S) {
    this.camadas = camadas.map((c) => {
      const h = S[c.weights], w = new Float32Array(h.length);
      for (let i = 0; i < h.length; i++) w[i] = meioParaFloat(h[i]);
      return {w, b: S[c.bias], relu: c.activation === 'relu', ent: c.inputDim, sai: c.outputDim};
    });
  }
  rodar(entrada) {
    let x = entrada;
    for (const c of this.camadas) {
      const y = new Float32Array(c.sai);
      for (let o = 0; o < c.sai; o++) {
        let a = c.b[o];
        for (let i = 0; i < c.ent; i++) a += x[i] * c.w[i * c.sai + o];
        y[o] = c.relu && a < 0 ? 0 : a;
      }
      x = y;
    }
    return x;
  }
}

/** Decodificadores CVAE do GNM: [latente z, condição] → vetor de parâmetros. */
export class Amostrador {
  constructor(meta, S) {
    this.mId = meta.identity;
    this.mEx = meta.expression;
    this.id = new Decodificador(meta.identity.layers, S);
    this.ex = new Decodificador(meta.expression.layers, S);
    this.generos = meta.identity.genders;
    this.grupos = meta.identity.ethnicities;
    this.expressoes = meta.expression.labels;
    this.rng = criarSorteio(20261220);
  }

  static async carregar(url, aoProgresso) {
    const {meta, secoes} = lerConteiner(await baixar(url, aoProgresso));
    return new Amostrador(meta, secoes);
  }

  _latente(n, sigma) {
    const z = new Float32Array(n);
    for (let i = 0; i < n; i++) z[i] = normal(this.rng) * sigma;
    return z;
  }

  /** pesosGenero (2) e pesosGrupo (4): pesos ≥ 0; sigma 0 = rosto médio da classe. */
  identidade(pesosGenero, pesosGrupo, sigma = 1) {
    const L = this.mId.latentDim;
    const e = new Float32Array(L + pesosGenero.length + pesosGrupo.length);
    e.set(this._latente(L, sigma), 0);
    normalizar(e, L, pesosGenero);
    normalizar(e, L + pesosGenero.length, pesosGrupo);
    return this.id.rodar(e);
  }

  /** classe: índice da expressão, ou {índice: peso} para misturar. */
  expressao(classe, sigma = 1) {
    const L = this.mEx.latentDim;
    const e = new Float32Array(L + this.mEx.conditionDim);
    const lista = typeof classe === 'number' ? [[classe, 1]] : Object.entries(classe).map(([k, w]) => [Number(k), w]);
    const tot = lista.reduce((s, [, w]) => s + w, 0) || 1;
    for (const [k, w0] of lista) {
      const w = w0 / tot;
      if (!w) continue;
      const z = this._latente(L, sigma);
      for (let i = 0; i < L; i++) e[i] += z[i] * w;
      e[L + k] += w;
    }
    return this.ex.rodar(e);
  }
}

function normalizar(destino, inicio, pesos) {
  const t = pesos.reduce((s, w) => s + Math.max(0, w), 0);
  for (let i = 0; i < pesos.length; i++) destino[inicio + i] = t > 0 ? Math.max(0, pesos[i]) / t : 1 / pesos.length;
}
