// Viniverso Scan Lab — browser-only preparation and honest inspection.
// This module never uploads media and does not claim to reconstruct cameras or train splats.
import { reconstructHull, meshToPly } from "./visual-hull.js";

import { meshToGlb } from "./mesh-glb.js";

const $ = (id) => document.getElementById(id);
const videoInput = $("video-input"), photoInput = $("photo-input"), video = $("source-video");
const details = $("source-details"), processStatus = $("process-status");
const extractButton = $("extract"), cancelButton = $("cancel"), exportButton = $("export-dataset");
const frameGrid = $("frames"), progress = $("progress"), photoPreview = $("photo-preview");
const MAX_VIDEO = 512 * 1024 * 1024, MAX_PHOTO = 25 * 1024 * 1024;
const MAX_MODEL = 120 * 1024 * 1024;
let source = null, sourceURL = null, selected = [], token = 0;
let hullToken = 0, hullOutput = null;
let viewer = null;

const bytes = (n) => n < 1024 * 1024 ? `${(n / 1024).toFixed(0)} KiB` : `${(n / 1024 / 1024).toFixed(1)} MiB`;
const message = (element, value) => { element.textContent = value; };

function clearSelected() {
  hullToken++;
  hullOutput = null;
  $("export-hull").disabled = true;
  $("hull-progress").value = 0;
  $("build-hull").disabled = true;
  $("cancel-hull").disabled = true;
  for (const frame of selected) URL.revokeObjectURL(frame.url);
  selected = [];
  frameGrid.replaceChildren();
  exportButton.disabled = true;
  progress.value = 0;
}

function updateHullAvailable() {
  $("build-hull").disabled = !(
    source?.kind === "video" && selected.length >= 8 &&
    $("turntable-confirm").checked && $("cancel-hull").disabled
  );
}
$("turntable-confirm").addEventListener("change", updateHullAvailable);
$("threshold").addEventListener("input", () => { $("threshold-value").value = $("threshold").value; });

function clearSource() {
  token++;
  clearSelected();
  if (sourceURL) URL.revokeObjectURL(sourceURL);
  sourceURL = null;
  video.pause();
  video.removeAttribute("src");
  video.load();
  video.hidden = true;
  photoPreview.replaceChildren();
  photoPreview.hidden = true;
  source = null;
  extractButton.disabled = true;
  cancelButton.disabled = true;
}

videoInput.addEventListener("change", () => {
  clearSource();
  const file = videoInput.files?.[0];
  if (!file) return;
  if (!/\.(mp4|webm|mov)$/i.test(file.name) || file.size > MAX_VIDEO || file.size === 0) {
    message(details, "Use MP4, WebM ou MOV de até 512 MiB. A decodificação depende do navegador.");
    return;
  }
  source = { kind: "video", file };
  sourceURL = URL.createObjectURL(file);
  video.src = sourceURL;
  video.hidden = false;
  message(details, `Lendo ${file.name} (${bytes(file.size)})…`);
  video.addEventListener("loadedmetadata", () => {
    if (source?.file !== file) return;
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0 || duration > 20 * 60 || video.videoWidth > 8192 || video.videoHeight > 8192) {
      message(details, "Duração ou resolução fora do limite experimental (20 min / 8192 px).");
      source = null;
      return;
    }
    message(details, `${file.name} · ${bytes(file.size)}\n${video.videoWidth} × ${video.videoHeight} · ${duration.toFixed(2)} s\nArquivo local; nenhuma transmissão.`);
    extractButton.disabled = false;
    message(processStatus, "Pronto para extrair quadros. Poses e escala ainda são desconhecidas.");
  }, { once: true });
  video.addEventListener("error", () => {
    if (source?.file === file) {
      message(details, "Este navegador não conseguiu decodificar o vídeo. Converta para MP4 H.264 ou WebM VP9.");
      extractButton.disabled = true;
    }
  }, { once: true });
});

photoInput.addEventListener("change", () => {
  clearSource();
  const files = [...(photoInput.files || [])];
  if (!files.length) return;
  if (files.length > 120 || files.some((file) => !/\.(jpe?g|png|webp)$/i.test(file.name) || file.size > MAX_PHOTO || !file.size)) {
    message(details, "Selecione até 120 imagens JPG, PNG ou WebP, cada uma com até 25 MiB.");
    return;
  }
  source = { kind: "photos", files };
  photoPreview.hidden = false;
  for (const file of files.slice(0, 5)) {
    const image = document.createElement("img");
    const url = URL.createObjectURL(file);
    image.src = url;
    image.alt = file.name;
    image.onload = () => URL.revokeObjectURL(url);
    image.onerror = () => URL.revokeObjectURL(url);
    photoPreview.append(image);
  }
  message(details, `${files.length} fotografias · ${bytes(files.reduce((sum, file) => sum + file.size, 0))}\nOrdem: seleção de arquivos. Poses e escala desconhecidas.`);
  extractButton.disabled = false;
  message(processStatus, "Pronto para selecionar fotos por intervalo e nitidez.");
});

function sharpness(imageData) {
  const { data, width, height } = imageData;
  const gray = new Float32Array(width * height);
  for (let i = 0, p = 0; p < gray.length; i += 1, p += 4) gray[i] = .2126 * data[p] + .7152 * data[p + 1] + .0722 * data[p + 2];
  let sum = 0, squares = 0, count = 0;
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const k = y * width + x;
    const lap = gray[k - 1] + gray[k + 1] + gray[k - width] + gray[k + width] - 4 * gray[k];
    sum += lap; squares += lap * lap; count++;
  }
  return squares / count - (sum / count) ** 2;
}

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function frameFromImage(image, maxWidth) {
  const naturalWidth = image.videoWidth || image.width;
  const naturalHeight = image.videoHeight || image.height;
  if (!naturalWidth || !naturalHeight) throw new Error("Imagem vazia");
  const width = Math.min(maxWidth, naturalWidth);
  const height = Math.max(1, Math.round(naturalHeight * width / naturalWidth));
  const canvas = makeCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height);
  const scoreCanvas = makeCanvas(128, 128);
  const scoreContext = scoreCanvas.getContext("2d", { willReadFrequently: true });
  scoreContext.drawImage(canvas, 0, 0, 128, 128);
  const score = sharpness(scoreContext.getImageData(0, 0, 128, 128));
  const blob = await new Promise((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("JPEG não disponível")), "image/jpeg", .88));
  return { blob, score, width, height };
}

function seekVideo(time, currentToken) {
  return new Promise((resolve, reject) => {
    if (currentToken !== token) return reject(new Error("Cancelado"));
    if (Math.abs(video.currentTime - time) < .005 && video.readyState >= 2) return resolve();
    const timeout = setTimeout(() => finish(new Error("Tempo de decodificação excedido")), 12000);
    const onSeek = () => finish();
    const onError = () => finish(new Error("Falha ao decodificar o vídeo"));
    function finish(error) {
      clearTimeout(timeout);
      video.removeEventListener("seeked", onSeek);
      video.removeEventListener("error", onError);
      error ? reject(error) : resolve();
    }
    video.addEventListener("seeked", onSeek, { once: true });
    video.addEventListener("error", onError, { once: true });
    video.currentTime = time;
  });
}

function appendFrame(frame, index, label) {
  frame.file = `frame-${String(index).padStart(4, "0")}.jpg`;
  frame.url = URL.createObjectURL(frame.blob);
  selected.push(frame);
  const tile = document.createElement("div");
  tile.className = "frame";
  const image = document.createElement("img");
  image.src = frame.url;
  image.alt = `${frame.file}: ${label}`;
  const caption = document.createElement("span");
  caption.textContent = label;
  tile.append(image, caption);
  frameGrid.append(tile);
}

async function extract() {
  if (!source) return;
  const ownToken = ++token;
  const current = source;
  clearSelected();
  extractButton.disabled = true;
  cancelButton.disabled = false;
  const count = Number($("frame-count").value), width = Number($("frame-width").value);
  const begin = performance.now();
  try {
    const bins = current.kind === "photos" ? Math.min(count, current.files.length) : count;
    video.pause();
    for (let bin = 0; bin < bins; bin++) {
      if (ownToken !== token) throw new Error("Cancelado");
      const options = [];
      if (current.kind === "video") {
        for (const offset of [.25, .75]) {
          const time = Math.min(video.duration - .04, (bin + offset) * video.duration / bins);
          await seekVideo(time, ownToken);
          const frame = await frameFromImage(video, width);
          options.push({ ...frame, time });
        }
      } else {
        const start = Math.floor(bin * current.files.length / bins);
        const end = Math.floor((bin + 1) * current.files.length / bins);
        const candidateIndices = [...new Set([start, Math.max(start, end - 1)])];
        for (const index of candidateIndices) {
          const bitmap = await createImageBitmap(current.files[index]);
          try { options.push({ ...await frameFromImage(bitmap, width), sourceName: current.files[index].name }); }
          finally { bitmap.close(); }
        }
      }
      if (ownToken !== token) throw new Error("Cancelado");
      const best = options.reduce((a, b) => b.score > a.score ? b : a);
      appendFrame(best, bin, current.kind === "video" ? `${best.time.toFixed(1)} s` : best.sourceName);
      progress.value = (bin + 1) / bins;
      message(processStatus, `${bin + 1}/${bins} quadros selecionados · ${((performance.now() - begin) / 1000).toFixed(1)} s`);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    exportButton.disabled = false;
    updateHullAvailable();
    message(processStatus, `${selected.length} imagens preparadas em ${((performance.now() - begin) / 1000).toFixed(2)} s. Câmeras e geometria não foram reconstruídas.`);
  } catch (error) {
    if (ownToken === token) {
      clearSelected();
      message(processStatus, error.message === "Cancelado" ? "Extração cancelada; quadros temporários descartados." : `Falha na extração: ${error.message}`);
    }
  } finally {
    if (ownToken === token) {
      extractButton.disabled = !source;
      cancelButton.disabled = true;
    }
  }
}

extractButton.addEventListener("click", extract);
cancelButton.addEventListener("click", () => { token++; clearSelected(); cancelButton.disabled = true; extractButton.disabled = !source; message(processStatus, "Cancelado."); });

// Minimal ZIP writer (STORE only): avoids loading a third-party CDN library.
const encoder = new TextEncoder();
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc32(data) {
  let c = 0xffffffff;
  for (const value of data) c = crcTable[(c ^ value) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function zipPart(size, fill) {
  const bytes = new Uint8Array(size);
  fill(new DataView(bytes.buffer));
  return bytes;
}
async function makeZip(entries) {
  const chunks = [], central = [];
  let offset = 0;
  for (const [name, content] of entries) {
    const fileName = encoder.encode(name);
    const data = content instanceof Blob ? new Uint8Array(await content.arrayBuffer()) : encoder.encode(content);
    const checksum = crc32(data);
    const local = zipPart(30, (v) => {
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true);
      v.setUint32(14, checksum, true); v.setUint32(18, data.length, true); v.setUint32(22, data.length, true);
      v.setUint16(26, fileName.length, true);
    });
    const directory = zipPart(46, (v) => {
      v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); v.setUint16(6, 20, true);
      v.setUint16(8, 0x0800, true); v.setUint32(16, checksum, true);
      v.setUint32(20, data.length, true); v.setUint32(24, data.length, true);
      v.setUint16(28, fileName.length, true); v.setUint32(42, offset, true);
    });
    chunks.push(local, fileName, data);
    central.push(directory, fileName);
    offset += local.length + fileName.length + data.length;
  }
  const centralSize = central.reduce((sum, item) => sum + item.length, 0);
  const end = zipPart(22, (v) => {
    v.setUint32(0, 0x06054b50, true); v.setUint16(8, entries.length, true); v.setUint16(10, entries.length, true);
    v.setUint32(12, centralSize, true); v.setUint32(16, offset, true);
  });
  return new Blob([...chunks, ...central, end], { type: "application/zip" });
}

exportButton.addEventListener("click", async () => {
  if (!selected.length || !source) return;
  exportButton.disabled = true;
  try {
    const manifest = {
      schema: "viniverso.scan.frames.v1", coordinate_system: "not_estimated", units: "unknown",
      source_kind: source.kind, source_file: source.kind === "video" ? source.file.name : null,
      selection: { method: "temporal_bins_laplacian_variance", frame_count: selected.length,
        candidates_per_bin: 2, output_width_limit_px: Number($("frame-width").value) },
      frames: selected.map(({ file, time, sourceName, score, width, height }) => ({
        file, time_s_estimate: time ?? null, original_file: sourceName ?? null,
        sharpness: Number(score.toFixed(4)), width, height,
      })),
      notice: "Frames apenas. Sem parâmetros intrínsecos, poses de câmera, escala ou reconstrução.",
    };
    const zip = await makeZip([
      ["manifest.json", JSON.stringify(manifest, null, 2) + "\n"],
      ...selected.map(({ file, blob }) => [`images/${file}`, blob]),
    ]);
    const url = URL.createObjectURL(zip);
    const link = document.createElement("a");
    link.href = url;
    link.download = "viniverso-scan-frames.zip";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    message(processStatus, `${selected.length} quadros exportados (${bytes(zip.size)}). Sem câmeras reconstruídas.`);
  } catch (error) {
    message(processStatus, `Falha ao gerar ZIP: ${error.message}`);
  } finally { exportButton.disabled = !selected.length; }
});

$("build-hull").addEventListener("click", async () => {
  if (source?.kind !== "video" || selected.length < 8 || !$("turntable-confirm").checked) return;
  const ownToken = ++hullToken;
  const frames = selected.slice(), duration = video.duration, threshold = Number($("threshold").value);
  const begin = performance.now();
  $("build-hull").disabled = true;
  $("cancel-hull").disabled = false;
  $("export-hull").disabled = true;
  $("hull-progress").value = 0;
  hullOutput = null;
  try {
    const result = await reconstructHull(frames, duration, threshold,
      () => { if (ownToken !== hullToken) throw new Error("Cancelado"); },
      (fraction, phase) => {
        $("hull-progress").value = fraction;
        message($("hull-status"), `${phase} · ${(fraction * 100).toFixed(0)}%`);
      }, $("keep-openings").checked, $("capture-color").checked);
    if (ownToken !== hullToken) return;
    hullOutput = result;
    const elapsed = (performance.now() - begin) / 1000;
    $("export-hull").disabled = false;
    message($("hull-status"), `${result.metrics.vertices.toLocaleString("pt-BR")} vértices · ${result.metrics.triangles.toLocaleString("pt-BR")} triângulos · ${elapsed.toFixed(2)} s · grade ${result.metrics.grid.join("×")}. Escala arbitrária.`);
    viewer?.previewHull(result);
  } catch (error) {
    if (ownToken === hullToken) message($("hull-status"), `Visual hull não gerado: ${error.message}`);
  } finally {
    if (ownToken === hullToken) {
      $("cancel-hull").disabled = true;
      updateHullAvailable();
    }
  }
});

$("cancel-hull").addEventListener("click", () => {
  hullToken++;
  hullOutput = null;
  $("export-hull").disabled = true;
  $("cancel-hull").disabled = true;
  $("hull-progress").value = 0;
  message($("hull-status"), "Reconstrução cancelada; volume temporário descartado.");
  updateHullAvailable();
});

$("export-hull").addEventListener("click", () => {
  if (!hullOutput) return;
  const format = $("mesh-format").value;
  const url = URL.createObjectURL(format === "glb" ? meshToGlb(hullOutput) : meshToPly(hullOutput));
  const link = document.createElement("a");
  link.href = url;
  link.download = `viniverso-visual-hull-experimental.${format}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});

async function initViewer() {
  const canvas = $("viewport"), status = $("model-status"), renderStatus = $("render-status");
  let THREE, OrbitControls, PLYLoader, GLTFLoader;
  try {
    [THREE, { OrbitControls }, { PLYLoader }, { GLTFLoader }] = await Promise.all([
      import("three"), import("three/addons/controls/OrbitControls.js"),
      import("three/addons/loaders/PLYLoader.js"), import("three/addons/loaders/GLTFLoader.js"),
    ]);
  } catch (error) {
    message(status, "O visor requer Three.js 0.170; módulo indisponível. A extração local continua utilizável.");
    return;
  }
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b1722);
  const camera = new THREE.PerspectiveCamera(55, 1, .01, 10000);
  camera.position.set(2, 1.5, 3);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "default" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, matchMedia("(max-width: 760px)").matches ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = .08;
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x4b3844, 2.3));
  const light = new THREE.DirectionalLight(0xffd1ad, 2);
  light.position.set(2, 4, 3);
  scene.add(light);
  const grid = new THREE.GridHelper(3, 16, 0x675468, 0x403947);
  grid.position.y = -1;
  scene.add(grid);
  let current = null, renderNeeded = true;
  function redraw() { renderNeeded = true; }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    redraw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  controls.addEventListener("change", redraw);
  function tick() {
    requestAnimationFrame(tick);
    if (controls.update() || renderNeeded) {
      renderer.render(scene, camera);
      renderNeeded = false;
    }
  }
  resize(); tick();
  function disposeCurrent() {
    if (!current) return;
    scene.remove(current);
    current.traverse((item) => {
      item.geometry?.dispose();
      const materials = Array.isArray(item.material) ? item.material : [item.material];
      for (const material of materials) {
        if (!material) continue;
        for (const key of ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap"]) material[key]?.dispose();
        material.dispose();
      }
    });
    current = null;
  }
  function fit(object) {
    const box = new THREE.Box3().setFromObject(object);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    if (!Number.isFinite(sphere.radius) || sphere.radius < 1e-9) throw new Error("Geometria sem extensão 3D válida");
    const radius = sphere.radius;
    controls.target.copy(sphere.center);
    camera.position.copy(sphere.center).add(new THREE.Vector3(1.4, .9, 1.6).normalize().multiplyScalar(radius * 3.5));
    camera.near = Math.max(.001, radius / 1000);
    camera.far = Math.max(100, radius * 100);
    camera.updateProjectionMatrix();
    controls.minDistance = radius * .2;
    controls.maxDistance = radius * 20;
    grid.position.y = box.min.y - Math.max(.01, radius * .02);
    grid.scale.setScalar(Math.max(.1, radius));
    controls.update(); redraw();
  }
  viewer = {
    fit: () => current && fit(current),
    previewHull: ({ positions, indices, colors }) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      if (colors) geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geometry.setIndex(new THREE.BufferAttribute(indices, 1));
      geometry.computeVertexNormals();
      const object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
        vertexColors: !!colors, color: colors ? 0xffffff : 0xc6a17c, roughness: .9, metalness: .05, side: THREE.DoubleSide,
      }));
      fit(object);
      disposeCurrent();
      current = object;
      scene.add(object);
      $("empty-view").hidden = true;
      message(status, `Visual hull experimental · ${(indices.length / 3).toLocaleString("pt-BR")} triângulos · sem escala física`);
      message(renderStatus, "Malha local · WebGL · Three 0.170");
      redraw();
    },
  };
  async function openModel(file) {
    if (!file) return;
    if (!/\.(ply|glb)$/i.test(file.name) || !file.size || file.size > MAX_MODEL) {
      message(status, "Escolha PLY ou GLB de até 120 MiB.");
      return;
    }
    message(status, `Lendo ${file.name} (${bytes(file.size)})…`);
    try {
      const data = await file.arrayBuffer();
      let object, label;
      if (/\.ply$/i.test(file.name)) {
        const header = new TextDecoder().decode(data.slice(0, Math.min(data.byteLength, 8192))).split("end_header")[0];
        if (!header.startsWith("ply\n") && !header.startsWith("ply\r\n")) throw new Error("Cabeçalho PLY inválido");
        const gaussian = /property\s+\w+\s+(f_dc_0|scale_0|rot_0|opacity)/.test(header);
        const geometry = new PLYLoader().parse(data);
        const count = geometry.getAttribute("position")?.count || 0;
        if (!count || count > 5_000_000) { geometry.dispose(); throw new Error("PLY vazio ou acima de 5 milhões de pontos"); }
        const faces = geometry.index?.count ? geometry.index.count / 3 : 0;
        if (faces) {
          if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();
          object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
            vertexColors: !!geometry.getAttribute("color"), color: 0xd7ad85,
            roughness: .85, metalness: .08, side: THREE.DoubleSide,
          }));
          label = `malha PLY · ${Math.round(faces).toLocaleString("pt-BR")} triângulos`;
        } else {
          object = new THREE.Points(geometry, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false,
            vertexColors: !!geometry.getAttribute("color"), color: 0xf0b77e }));
          label = `${count.toLocaleString("pt-BR")} pontos · ${gaussian ? "PLY com atributos gaussianos; prévia apenas por pontos" : "nuvem de pontos"}`;
        }
      } else {
        const gltf = await new GLTFLoader().parseAsync(data, "");
        object = gltf.scene;
        let triangles = 0;
        object.traverse((item) => {
          if (!item.isMesh) return;
          const geometry = item.geometry;
          triangles += geometry.index ? geometry.index.count / 3 : (geometry.getAttribute("position")?.count || 0) / 3;
        });
        label = `Malha GLB · ${Math.round(triangles).toLocaleString("pt-BR")} triângulos${triangles ? "" : " (sem malha detectada)"}`;
      }
      fit(object);
      disposeCurrent();
      current = object;
      scene.add(object);
      if ($("wireframe").checked) current.traverse((item) => {
        if (!item.isMesh) return;
        for (const material of Array.isArray(item.material) ? item.material : [item.material]) material.wireframe = true;
      });
      $("empty-view").hidden = true;
      message(status, `${file.name} · ${label} · escala não calibrada`);
      message(renderStatus, `WebGL · Three 0.170 · ${bytes(file.size)}`);
      redraw();
    } catch (error) {
      message(status, `Não foi possível abrir o modelo: ${error.message}`);
    }
  }
  $("model-input").addEventListener("change", async (event) => {
    const input = event.target;
    await openModel(input.files?.[0]);
    input.value = "";
  });
  async function loadSample(path) {
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Amostra indisponível");
      await openModel(new File([await response.blob()], "Sculpture 1.glb"));
    } catch (error) { message(status, error.message); }
  }
  $("open-sample").addEventListener("click", () => loadSample("./sample/sculpture.glb"));
  $("open-color-sample").addEventListener("click", () => loadSample("./sample/sculpture-vertex-color.glb"));
  $("wireframe").addEventListener("change", (event) => {
    current?.traverse((item) => {
      if (!item.isMesh) return;
      for (const material of Array.isArray(item.material) ? item.material : [item.material]) material.wireframe = event.target.checked;
    });
    redraw();
  });
  addEventListener("pagehide", () => { disposeCurrent(); observer.disconnect(); controls.dispose(); renderer.dispose(); }, { once: true });
  message(renderStatus, "WebGL · Three 0.170");
}

$("reset-view").addEventListener("click", () => viewer?.fit());
$("gpu-status").textContent = "· WebGPU " + ("gpu" in navigator ? "API presente; hardware não validado" : "API indisponível neste navegador");
initViewer().catch((error) => message($("model-status"), `Visor indisponível: ${error.message}`));
addEventListener("pagehide", () => { clearSource(); }, { once: true });
