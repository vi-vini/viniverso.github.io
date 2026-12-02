export const formatoMetros = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export function zonaDoPonto(zonas, x, z) {
  return zonas.find(({ limites: [minX, minZ, maxX, maxZ] }) =>
    x >= minX && x < maxX && z >= minZ && z < maxZ);
}
