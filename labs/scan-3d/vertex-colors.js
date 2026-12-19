// Orthographic turntable view. Prefer vertices facing the camera and within
// one sampling interval of the frontmost projected surface vertex.
export async function projectColors(positions, views, angles, camera, check) {
  const count = positions.length / 3;
  const rgb = new Float32Array(positions.length);
  const weights = new Float32Array(count);
  const linear = Float32Array.from({ length: 256 }, (_, i) =>
    i <= 10 ? i / 3294.6 : ((i / 255 + .055) / 1.055) ** 2.4);
  const pixels = new Int32Array(count), depths = new Float32Array(count);
  for (let k = 0; k < views.length; k++) {
    check();
    const { width, height, mask, data } = views[k];
    const front = new Float32Array(width * height).fill(-Infinity);
    const cos = Math.cos(angles[k]), sin = Math.sin(angles[k]);
    for (let i = 0; i < count; i++) {
      const [x,y,z] = positions.subarray(3*i,3*i+3);
      const u = Math.round(camera.cx + camera.ppu * (x*cos + z*sin));
      const v = Math.round(camera.bottom - camera.ppu*y);
      const p = u >= 0 && u < width && v >= 0 && v < height ? v*width+u : -1;
      pixels[i] = p;
      depths[i] = z*cos - x*sin;
      if (p >= 0) front[p] = Math.max(front[p], depths[i]);
    }
    for (let i = 0; i < count; i++) {
      const p = pixels[i];
      if (p < 0 || !mask[p] || front[p] - depths[i] > 1 / camera.ppu) continue;
      const w = .05 + Math.max(0, depths[i]) ** 2 * 100;
      for (let c = 0; c < 3; c++) rgb[3*i+c] += w * linear[data[4*p+c]];
      weights[i] += w;
    }
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  check();
  for (let i = 0; i < count; i++)
    for (let c = 0; c < 3; c++) rgb[3*i+c] = weights[i] ? rgb[3*i+c]/weights[i] : .18;
  return rgb;
}
