// Single indexed triangle mesh. The hull uses right-handed, Y-up coordinates.
export function meshToGlb({ positions, indices, colors }) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i++) {
    const axis = i % 3;
    min[axis] = Math.min(min[axis], positions[i]);
    max[axis] = Math.max(max[axis], positions[i]);
  }
  const binarySize = positions.byteLength + indices.byteLength + (colors?.byteLength ?? 0);
  const model = {
    asset: { version: "2.0", generator: "Viniverso Scan Lab" },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
    meshes: [{ name: "Visual hull", extras: { scaleCalibrated: false },
      primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
    buffers: [{ byteLength: binarySize }],
    bufferViews: [
      { buffer: 0, byteLength: positions.byteLength, target: 34962 },
      { buffer: 0, byteOffset: positions.byteLength, byteLength: indices.byteLength, target: 34963 }
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: positions.length / 3, type: "VEC3", min, max },
      { bufferView: 1, componentType: 5125, count: indices.length, type: "SCALAR" }
    ]
  };
  if (colors) {
    model.meshes[0].primitives[0].attributes.COLOR_0 = 2;
    model.bufferViews.push({ buffer: 0, byteOffset: positions.byteLength + indices.byteLength,
      byteLength: colors.byteLength, target: 34962 });
    model.accessors.push({ bufferView: 2, componentType: 5126, count: colors.length / 3, type: "VEC3" });
  }
  const json = new TextEncoder().encode(JSON.stringify(model));
  const paddedSize = Math.ceil(json.length / 4) * 4;
  const prefix = new Uint8Array(20 + paddedSize + 8);
  const header = new DataView(prefix.buffer);
  [0x46546c67, 2, prefix.length + binarySize, paddedSize, 0x4e4f534a].forEach(
    (value, i) => header.setUint32(i * 4, value, true));
  prefix.fill(32, 20, 20 + paddedSize);
  prefix.set(json, 20);
  header.setUint32(20 + paddedSize, binarySize, true);
  header.setUint32(24 + paddedSize, 0x004e4942, true);
  return new Blob([prefix, positions, indices, ...(colors ? [colors] : [])], { type: "model/gltf-binary" });
}
