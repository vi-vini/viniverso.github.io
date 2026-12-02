const dados = new URL("./dados/", import.meta.url);

export const apartamento = {
  id: "apartamento",
  titulo: "Apartamento",
  descricao: "Um espaço real reconstruído com Gaussian Splatting.",
  arquivos: {
    sog: new URL("apartment.sog", dados).href,
    rad: new URL("apartment-rad/apartment-lod.rad", dados).href,
  },
  origem: [-1.25, 0.4, 2.4],
  alvo: [0, 0.3, 0],
  rotacao: [Math.PI, 0, 0],
  limites: { x: [-3, 3], z: [-3, 3] },
  posicaoObjeto: [-0.25, -0.13, 0.9],
  campoDeVisao: 65,
  paginas: 16,
};

export const grandCourts = {
  id: "grand-courts",
  titulo: "Grand Courts",
  descricao: "Galeria de arte escaneada na Art Gallery of New South Wales, em Sydney.",
  arquivos: { rad: new URL("grand-courts/grand-courts-lod.rad", dados).href },
  origem: [7.1153, 2.4836, -8.2389],
  alvo: [3.2908, 2.0498, -3.2547],
  rotacao: [0, 0, Math.PI],
  limites: { x: [-5, 9], z: [-10, 6] },
  posicaoObjeto: [5.8, 1.7, -6.6],
  campoDeVisao: 75,
  paginas: 20,
};

export function scanDaUrl(parametros) {
  return parametros.get("scan") === grandCourts.id ? grandCourts : apartamento;
}
