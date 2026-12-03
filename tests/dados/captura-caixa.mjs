export function pontosDaSala(angulo = 0.37) {
  const pontos = [];
  function ponto(x, y, z) {
    pontos.push([
      2 * (x * Math.cos(angulo) - z * Math.sin(angulo)) + 4,
      2 * y - 2,
      2 * (x * Math.sin(angulo) + z * Math.cos(angulo)) + 5,
    ]);
  }
  for (let i = 0; i <= 38; i += 1) {
    for (let j = 0; j <= 24; j += 1) {
      const u = i / 38;
      const v = j / 24;
      ponto(8 * u, 0, 6 * v);
      ponto(8 * u, 3.2, 6 * v);
      ponto(8 * u, 3.2 * v, 0);
      ponto(8 * u, 3.2 * v, 6);
      ponto(0, 3.2 * v, 6 * u);
      ponto(8, 3.2 * v, 6 * u);
    }
  }
  for (let i = 0; i < 35; i += 1) ponto(-300 + i, 9, 99);
  return pontos;
}

export function capturaPly(pontos = pontosDaSala()) {
  const cabecalho = `ply
format binary_little_endian 1.0
comment Ensaio sintético
element vertex ${pontos.length}
property uchar red
property float x
property float y
property float z
property float opacity
end_header
`;
  const dados = Buffer.alloc(17 * pontos.length);
  for (const [i, xyz] of pontos.entries()) {
    for (let j = 0; j < 3; j += 1) dados.writeFloatLE(xyz[j], i * 17 + 1 + j * 4);
  }
  return Buffer.concat([Buffer.from(cabecalho), dados]);
}
