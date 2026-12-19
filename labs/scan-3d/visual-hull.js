import { projectColors } from "./vertex-colors.js";
// Orthographic silhouette intersection for a fixed camera / one turntable revolution.
// Experimental geometry only: no SfM, metric calibration, texture or Gaussian training.

const NX = 48, NY = 96, NZ = 48;

function objectSilhouette(rgba, width, height, threshold, keepOpenings) {
  const size = width * height;
  const foreground = new Uint8Array(size);
  for (let p = 0, k = 0; p < size; p++, k += 4) {
    foreground[p] = Math.max(rgba[k], rgba[k + 1], rgba[k + 2]) > threshold ? 1 : 0;
  }
  const visited = new Uint8Array(size), queue = new Int32Array(size);
  let largest = [];
  for (let seed = 0; seed < size; seed++) {
    if (!foreground[seed] || visited[seed]) continue;
    let head = 0, tail = 1;
    queue[0] = seed;
    visited[seed] = 1;
    while (head < tail) {
      const p = queue[head++], x = p % width, y = (p / width) | 0;
      const neighbors = [x > 0 ? p - 1 : -1, x + 1 < width ? p + 1 : -1,
        y > 0 ? p - width : -1, y + 1 < height ? p + width : -1];
      for (const next of neighbors) if (next >= 0 && foreground[next] && !visited[next]) {
        visited[next] = 1; queue[tail++] = next;
      }
    }
    if (tail > largest.length) largest = Array.from(queue.subarray(0, tail));
  }
  if (largest.length < 50) throw new Error("Silhueta não encontrada; reveja limiar e fundo");
  const mask = new Uint8Array(size);
  for (const p of largest) mask[p] = 1;
  // Holes in a silhouette cannot reveal cavities in this model. Fill them consistently.
  const outside = new Uint8Array(size);
  let head = 0, tail = 0;
  function seed(p) { if (!mask[p] && !outside[p]) { outside[p] = 1; queue[tail++] = p; } }
  for (let x = 0; x < width; x++) { seed(x); seed((height - 1) * width + x); }
  for (let y = 0; y < height; y++) { seed(y * width); seed(y * width + width - 1); }
  while (head < tail) {
    const p = queue[head++], x = p % width, y = (p / width) | 0;
    const neighbors = [x > 0 ? p - 1 : -1, x + 1 < width ? p + 1 : -1,
      y > 0 ? p - width : -1, y + 1 < height ? p + width : -1];
    for (const next of neighbors) if (next >= 0 && !mask[next] && !outside[next]) {
      outside[next] = 1; queue[tail++] = next;
    }
  }
  for (let p = 0; p < size; p++) if (!keepOpenings && !outside[p]) mask[p] = 1;
  let xmin = width, xmax = 0, ymin = height, ymax = 0;
  for (let p = 0; p < size; p++) if (mask[p]) {
    const x = p % width, y = (p / width) | 0;
    xmin = Math.min(xmin, x); xmax = Math.max(xmax, x);
    ymin = Math.min(ymin, y); ymax = Math.max(ymax, y);
  }
  if (xmin < 2 || xmax >= width - 2 || ymin < 2 || ymax >= height - 2) {
    throw new Error("Silhueta encosta na borda; recorte não confiável");
  }
  return { mask, box: { xmin, xmax, ymin, ymax } };
}

async function segmentFrame(blob, threshold, keepOpenings, captureColor) {
  const image = await createImageBitmap(blob);
  try {
    const width = Math.min(160, image.width), height = Math.round(image.height * width / image.width);
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, width, height);
    const { data } = context.getImageData(0, 0, width, height);
    return { ...objectSilhouette(data, width, height, threshold, keepOpenings), width, height, data: captureColor ? data : null };
  } finally { image.close(); }
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 0));
const mid = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];

export async function reconstructHull(frames, duration, threshold, check, progress, keepOpenings = false, captureColor = false) {
  if (frames.length < 8 || !Number.isFinite(duration) || duration <= 0) throw new Error("São necessários 8 quadros e a duração da volta");
  const masks = [];
  for (let i = 0; i < frames.length; i++) {
    check();
    masks.push(await segmentFrame(frames[i].blob, threshold, keepOpenings, captureColor));
    progress(.05 + .25 * (i + 1) / frames.length, `Segmentando ${i + 1}/${frames.length}`);
    await pause();
  }
  const { width, height } = masks[0];
  if (masks.some((mask) => mask.width !== width || mask.height !== height)) throw new Error("Dimensões de quadro inconsistentes");
  const cx = mid(masks.map(({ box }) => (box.xmin + box.xmax) / 2));
  const bottom = mid(masks.map(({ box }) => box.ymax));
  const heightPx = Math.max(...masks.map(({ box }) => bottom - box.ymin));
  if (heightPx < 16) throw new Error("Objeto pequeno demais para esta grade");
  const ppu = heightPx; // one arbitrary unit of height
  const radius = Math.max(...masks.map(({ box }) => Math.max(Math.abs(box.xmin - cx), Math.abs(box.xmax - cx)))) / ppu + .035;
  if (radius < .05 || radius > 2) throw new Error("Proporção da silhueta fora do intervalo experimental");
  const occupied = new Uint8Array(NX * NY * NZ).fill(1);
  const xp = Float32Array.from({ length: NX }, (_, i) => -radius + (i + .5) * 2 * radius / NX);
  const zp = Float32Array.from({ length: NZ }, (_, i) => -radius + (i + .5) * 2 * radius / NZ);
  const vp = Int32Array.from({ length: NY }, (_, i) => Math.round(bottom - ppu * (i + .5) / NY));
  let occupiedCount = occupied.length;
  for (let k = 0; k < masks.length; k++) {
    check();
    const angle = 2 * Math.PI * (frames[k].time ?? (k + .5) * duration / masks.length) / duration;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const u = new Int32Array(NX * NZ);
    for (let ix = 0; ix < NX; ix++) for (let iz = 0; iz < NZ; iz++)
      u[ix * NZ + iz] = Math.round(cx + ppu * (xp[ix] * cos + zp[iz] * sin));
    const mask = masks[k].mask;
    for (let ix = 0; ix < NX; ix++) for (let iy = 0; iy < NY; iy++) for (let iz = 0; iz < NZ; iz++) {
      const p = (ix * NY + iy) * NZ + iz;
      if (!occupied[p]) continue;
      const px = u[ix * NZ + iz], py = vp[iy];
      if (px < 0 || px >= width || py < 0 || py >= height || !mask[py * width + px]) {
        occupied[p] = 0; occupiedCount--;
      }
    }
    progress(.3 + .55 * (k + 1) / masks.length, `Cruzando silhuetas ${k + 1}/${masks.length}`);
    await pause();
  }
  check();
  if (occupiedCount < 100) throw new Error("Volume vazio: confira volta completa, eixo e limiar");
  const { positions, indices } = meshVoxels(occupied, radius);
  let colors;
  if (captureColor) {
    progress(.9, "Projetando cores");
    const angles = frames.map(frame => 2 * Math.PI * frame.time / duration);
    colors = await projectColors(positions, masks, angles, { cx, bottom, ppu }, check);
  }
  progress(1, "Malha gerada");
  return { positions, indices, colors, metrics: { masks: masks.length, grid: [NX, NY, NZ],
    occupied_voxels: occupiedCount, vertices: positions.length / 3, triangles: indices.length / 3,
    units: "arbitrary", method: "orthographic_turntable_visual_hull" } };
}

function meshVoxels(occupied, radius) {
  const positions = [], indices = [], vertices = new Map();
  const dx = 2 * radius / NX, dy = 1 / NY;
  function vertex(x, y, z) {
    const key = (x * (NY + 1) + y) * (NZ + 1) + z;
    if (vertices.has(key)) return vertices.get(key);
    const index = positions.length / 3;
    positions.push(-radius + x * dx, y * dy, -radius + z * dx);
    vertices.set(key, index);
    return index;
  }
  function quad(a, b, c, d) {
    const ia = vertex(...a), ib = vertex(...b), ic = vertex(...c), id = vertex(...d);
    indices.push(ia, ib, ic, ia, ic, id);
  }
  const at = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= NX || y >= NY || z >= NZ ? 0 : occupied[(x * NY + y) * NZ + z];
  for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) for (let z = 0; z < NZ; z++) {
    if (!at(x, y, z)) continue;
    if (!at(x - 1, y, z)) quad([x,y,z], [x,y,z+1], [x,y+1,z+1], [x,y+1,z]);
    if (!at(x + 1, y, z)) quad([x+1,y,z], [x+1,y+1,z], [x+1,y+1,z+1], [x+1,y,z+1]);
    if (!at(x, y - 1, z)) quad([x,y,z], [x+1,y,z], [x+1,y,z+1], [x,y,z+1]);
    if (!at(x, y + 1, z)) quad([x,y+1,z], [x,y+1,z+1], [x+1,y+1,z+1], [x+1,y+1,z]);
    if (!at(x, y, z - 1)) quad([x,y,z], [x,y+1,z], [x+1,y+1,z], [x+1,y,z]);
    if (!at(x, y, z + 1)) quad([x,y,z+1], [x+1,y,z+1], [x+1,y+1,z+1], [x,y+1,z+1]);
  }
  return { positions: new Float32Array(positions), indices: new Uint32Array(indices) };
}

export function meshToPly({ positions, indices }) {
  const vertices = positions.length / 3, faces = indices.length / 3;
  const header = new TextEncoder().encode(`ply\nformat binary_little_endian 1.0\ncomment Viniverso Scan Lab visual hull; arbitrary units; not a trained Gaussian splat\nelement vertex ${vertices}\nproperty float x\nproperty float y\nproperty float z\nelement face ${faces}\nproperty list uchar int vertex_indices\nend_header\n`);
  const buffer = new ArrayBuffer(header.length + vertices * 12 + faces * 13);
  const raw = new Uint8Array(buffer), view = new DataView(buffer);
  raw.set(header);
  let offset = header.length;
  for (const coordinate of positions) { view.setFloat32(offset, coordinate, true); offset += 4; }
  for (let i = 0; i < indices.length; i += 3) {
    view.setUint8(offset++, 3);
    for (let j = 0; j < 3; j++) { view.setInt32(offset, indices[i + j], true); offset += 4; }
  }
  return new Blob([buffer], { type: "application/octet-stream" });
}
