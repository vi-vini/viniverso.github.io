// nanite-like.js: detalhe da malha que cresce com o zoom (ideia do Nanite, em WebGL 2).
// Base: o protótipo MalhaLOD do estudo-nanite (clusters + erro projetado em pixels). Aqui a escolha é feita por bloco:
// cada peça é cortada em blocos de ~2 mil triângulos, cada bloco ganha uma cadeia de simplificações (meshoptimizer,
// bordas travadas para os blocos vizinhos não abrirem frestas) e, a cada quadro, cada bloco usa o nível mais simples
// cujo erro, medido em pixels na tela, fica abaixo do limiar. Perto da câmera: malha original; longe: menos triângulos.
// As malhas continuam as mesmas (só o índice muda), então materiais, tremor PS1, sombra e montagem seguem iguais.
export function naniteLike(THREE, root, MS, opcoes = {}) {
  const BLOCO = opcoes.bloco || 2048, RAZOES = opcoes.razoes || [0.5, 0.25, 0.125, 0.0625, 0.03];
  const pecas = [], _c = new THREE.Vector3(), _cam = new THREE.Vector3();
  let total = 0, desenhados = 0, limiar = opcoes.limiar || 1.5, trava = 0, mudou = true;
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.geometry.index || o.isSkinnedMesh) return;
    const g = o.geometry, P = g.attributes.position;
    if (!(P.array instanceof Float32Array) || P.itemSize !== 3 || P.isInterleavedBufferAttribute) return;
    const pos = P.array, nv = P.count, idx0 = Uint32Array.from(g.index.array), nt = idx0.length / 3;
    if (nt < BLOCO / 2) return;
    // 1. blocos: divide os triângulos pela mediana do eixo mais longo até cada bloco ter no máximo BLOCO triângulos
    const cen = new Float32Array(nt * 3);
    for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) cen[t * 3 + k] = (pos[idx0[t * 3] * 3 + k] + pos[idx0[t * 3 + 1] * 3 + k] + pos[idx0[t * 3 + 2] * 3 + k]) / 3;
    const folhas = [], pilha = [Array.from({ length: nt }, (_, i) => i)];
    while (pilha.length) {
      const L = pilha.pop();
      if (L.length <= BLOCO) { folhas.push(L); continue; }
      const mn = [1e30, 1e30, 1e30], mx = [-1e30, -1e30, -1e30];
      for (const t of L) for (let k = 0; k < 3; k++) { const v = cen[t * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
      const e = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]], ax = e[0] >= e[1] && e[0] >= e[2] ? 0 : e[1] >= e[2] ? 1 : 2;
      L.sort((a, b) => cen[a * 3 + ax] - cen[b * 3 + ax]);
      const m = L.length >> 1; pilha.push(L.slice(0, m), L.slice(m));
    }
    // 2. cadeia de níveis de cada bloco (erro absoluto acumulado, nas unidades da malha)
    const escala = MS.getScale(pos, 3), blocos = [];
    for (const L of folhas) {
      const i0 = new Uint32Array(L.length * 3);
      L.forEach((t, j) => { i0[j * 3] = idx0[t * 3]; i0[j * 3 + 1] = idx0[t * 3 + 1]; i0[j * 3 + 2] = idx0[t * 3 + 2]; });
      const niveis = [{ idx: i0, erro: 0 }];
      let atual = i0, erroAc = 0;
      for (const r of RAZOES) {
        const alvo = Math.max(3, Math.floor(i0.length * r / 3) * 3);
        const [s, er] = MS.simplify(atual, pos, 3, alvo, 0.05, ["LockBorder"]);
        if (s.length >= atual.length * 0.92) break;   // não simplifica mais sem abrir as bordas
        erroAc = Math.max(erroAc, er * escala); atual = s;
        niveis.push({ idx: s, erro: erroAc });
      }
      // esfera do bloco
      const mn = [1e30, 1e30, 1e30], mx = [-1e30, -1e30, -1e30];
      for (let j = 0; j < i0.length; j++) for (let k = 0; k < 3; k++) { const v = pos[i0[j] * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
      const c = new THREE.Vector3((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2);
      blocos.push({ niveis, c, r: Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2, nivel: -1 });
    }
    const buf = new Uint32Array(idx0.length);
    const attr = new THREE.BufferAttribute(buf, 1); attr.setUsage(THREE.DynamicDrawUsage);
    g.setIndex(attr);
    const peca = { o, g, blocos, buf, attr, nt, sel: new Int8Array(blocos.length).fill(0) };
    pecas.push(peca); total += nt;
    escreve(peca);   // começa com a malha inteira: quem lê o índice ao carregar (pintura, máscara) vê todos os triângulos
  });
  const pxPorUnidade = (camera, H) => (H / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  function escreve(p) {
    let n = 0;
    for (let b = 0; b < p.blocos.length; b++) { const ix = p.blocos[b].niveis[p.sel[b]].idx; p.buf.set(ix, n); n += ix.length; }
    p.g.setDrawRange(0, n); p.attr.clearUpdateRanges(); p.attr.addUpdateRange(0, n); p.attr.needsUpdate = true;
    p.n = n / 3;
  }
  // camera: PerspectiveCamera; H: altura do desenho em pixels. Devolve true quando algum índice mudou.
  function atualiza(camera, H) {
    _cam.setFromMatrixPosition(camera.matrixWorld);
    const k = pxPorUnidade(camera, H);
    let mudouAgora = false; desenhados = 0;
    for (const p of pecas) {
      const M = p.o.matrixWorld, s = M.getMaxScaleOnAxis();
      let troca = false;
      for (let b = 0; b < p.blocos.length; b++) {
        const B = p.blocos[b], N = B.niveis;
        let esc = 0;
        if (!trava) {
          _c.copy(B.c).applyMatrix4(M);
          const d = Math.max(_c.distanceTo(_cam) - B.r * s, 1e-4), f = k * s / d;
          // o nível mais simples cujo erro na tela fica abaixo do limiar (com folga ao simplificar, para não piscar)
          for (let l = N.length - 1; l > 0; l--) { const lim = l > p.sel[b] && p.sel[b] >= 0 ? limiar * 0.8 : limiar; if (N[l].erro * f <= lim) { esc = l; break; } }
        }
        if (esc !== p.sel[b]) { p.sel[b] = esc; troca = true; }
      }
      if (troca || p.n === undefined) { escreve(p); mudouAgora = true; }
      desenhados += p.n;
    }
    if (mudouAgora) mudou = true;
    return mudouAgora;
  }
  return {
    atualiza, pecas,
    get total() { return total; }, get desenhados() { return desenhados; },
    get limiar() { return limiar; }, set limiar(v) { limiar = v; },
    // trava: malha original inteira (ray tracing e pintura precisam do índice completo e fixo)
    travar(v) { trava = v ? 1 : 0; },
    get travado() { return !!trava; },
    niveis() { return pecas.map(p => ({ nome: p.o.name, tri: p.nt, blocos: p.blocos.length, niveis: p.blocos.map(b => b.niveis.length) })); }
  };
}
