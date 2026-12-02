export function zonaDoPonto(zonas, x, z) {
  return zonas.find(({ limites: [minX, minZ, maxX, maxZ] }) =>
    x >= minX && x < maxX && z >= minZ && z < maxZ);
}
