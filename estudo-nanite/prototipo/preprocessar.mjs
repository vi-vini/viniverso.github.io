// Pré-processamento offline (Node): malha densa → 6 LODs (meshoptimizer) → clusters de 64 triângulos com esfera e cone.
import { MeshoptSimplifier, MeshoptClusterizer } from "meshoptimizer";
import fs from "fs";
await MeshoptSimplifier.ready; await MeshoptClusterizer.ready;
const N = +(process.argv[2] || 512);
// terreno de teste: ruído em camadas (substituído pelo heightmap real quando houver)
const pos = new Float32Array(N * N * 3), nrm = new Float32Array(N * N * 3), uv = new Float32Array(N * N * 2);
const h = (x, z) => 18 * Math.sin(x * 0.013) * Math.cos(z * 0.011) + 6 * Math.sin(x * 0.05 + z * 0.03) + 1.5 * Math.sin(x * 0.21) * Math.sin(z * 0.17);
const S = 1.2;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const k = j * N + i, x = (i - N / 2) * S, z = (j - N / 2) * S, y = h(x, z);
  pos.set([x, y, z], k * 3); uv.set([i / (N - 1), j / (N - 1)], k * 2);
  const dx = h(x + 0.1, z) - h(x - 0.1, z), dz = h(x, z + 0.1) - h(x, z - 0.1), l = Math.hypot(dx, 0.2, dz);
  nrm.set([-dx / l, 0.2 / l, -dz / l], k * 3);
}
const idx = new Uint32Array((N - 1) * (N - 1) * 6); let t = 0;
for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, c = a + N, d = c + 1; idx.set([a, c, b, b, c, d], t); t += 6; }
const ALVOS = [[1, 0], [0.5, 0.002], [0.25, 0.006], [0.1, 0.02], [0.04, 0.06], [0.015, 0.15]];
const escala = MeshoptSimplifier.getScale(pos, 3);
let ind = idx, erroAc = 0; const lods = [], todosTri = [], todosCl = [];
let tri0 = 0, cl0 = 0;
for (const [r, e] of ALVOS) {
  let erro = 0;
  if (r < 1) { const [s, er] = MeshoptSimplifier.simplify(ind, pos, 3, Math.max(3, Math.floor(idx.length * r / 3) * 3), e, ["LockBorder"]); ind = s; erro = erroAc + er * escala; }
  erroAc = erro;
  const m = MeshoptClusterizer.buildMeshlets(ind, pos, 3, 192, 64, 0.25);
  const b = MeshoptClusterizer.computeMeshletBounds(m, pos, 3);
  for (let c = 0; c < m.meshletCount; c++) {
    const ml = MeshoptClusterizer.extractMeshlet(m, c), nt = ml.triangles.length / 3;
    for (let q = 0; q < 64; q++) for (let v = 0; v < 3; v++) todosTri.push(q < nt ? ml.vertices[ml.triangles[q * 3 + v]] : ml.vertices[0]);
    const B = b[c]; todosCl.push(B.centerX, B.centerY, B.centerZ, B.radius, B.coneAxisX, B.coneAxisY, B.coneAxisZ, B.coneCutoff);
  }
  lods.push({ primeiroTri: tri0, numTri: m.meshletCount * 64, primeiroCluster: cl0, numClusters: m.meshletCount, erro, triReais: ind.length / 3 });
  tri0 += m.meshletCount * 64; cl0 += m.meshletCount;
}
const blob = { lods, n: N * N, nIdx: todosTri.length, nCl: todosCl.length / 8 };
fs.writeFileSync("prototipo/terreno.json", JSON.stringify(blob));
fs.writeFileSync("prototipo/terreno.bin", Buffer.concat([pos, nrm, uv, new Uint32Array(todosTri), new Float32Array(todosCl)].map((a) => Buffer.from(a.buffer))));
console.log(JSON.stringify(lods.map((l) => [l.triReais, l.numClusters, +l.erro.toFixed(4)])));
