import { formatoMetros as formato } from "./geometria-sala.js";

export function desenharPlanta(planta, sala, { mostrarEstacoes = true } = {}) {
  function svg(tipo, atributos, texto) {
    const elemento = document.createElementNS("http://www.w3.org/2000/svg", tipo);
    for (const [chave, valor] of Object.entries(atributos)) elemento.setAttribute(chave, valor);
    if (texto) elemento.textContent = texto;
    planta.append(elemento);
    return elemento;
  }

  const { largura, profundidade, entrada, zonas, estacoes } = sala;
  const areas = new Map();
  const pontos = new Map();
  planta.setAttribute("viewBox", `-.72 -.84 ${largura + 1.44} ${profundidade + 1.68}`);
  for (const { id, titulo, limites: [x, y, fimX, fimY] } of zonas) {
    const area = svg("rect", {
      x, y, width: fimX - x, height: fimY - y, class: "zona-planta", "data-zona": id,
    });
    svg("rect", { x, y, width: fimX - x, height: fimY - y, class: "divisao-planta" });
    const rotulo = svg("text", { x: x + .22, y: y + .43, class: "zona-titulo" }, titulo);
    areas.set(id, { area, rotulo });
  }

  const fimEntrada = entrada.inicioX + entrada.largura;
  svg("path", { class: "parede-planta", d: `M${entrada.inicioX} ${profundidade}H0V0H${largura}V${profundidade}H${fimEntrada}` });
  svg("text", { x: largura / 2, y: -.28, "text-anchor": "middle", class: "medida-planta" }, `${formato.format(largura)} m`);
  svg("text", {
    x: -.27, y: profundidade / 2, transform: `rotate(-90 -.27 ${profundidade / 2})`,
    "text-anchor": "middle", class: "medida-planta",
  }, `${formato.format(profundidade)} m`);
  svg("text", { x: entrada.inicioX + entrada.largura / 2, y: profundidade + .43, "text-anchor": "middle", class: "medida-planta" }, `${formato.format(entrada.largura)} m`);
  svg("circle", { cx: 0, cy: 0, r: .085, class: "origem-planta" });
  svg("text", { x: .03, y: -.23, class: "medida-planta" }, "0,0");
  svg("text", { x: largura - .25, y: -.23, class: "medida-planta" }, "X");
  svg("text", { x: -.44, y: profundidade - .05, class: "medida-planta" }, "Z");

  if (mostrarEstacoes) {
    for (const { id, rotulo, azimuteGraus, posicao: [x, , z] } of estacoes) {
      const angulo = azimuteGraus * Math.PI / 180;
      svg("line", { x1: x, y1: z, x2: x - .35 * Math.sin(angulo), y2: z - .35 * Math.cos(angulo), class: "estacao-direcao" });
      const ponto = svg("circle", { cx: x, cy: z, r: .17, class: "estacao-ponto", "data-estacao": id });
      svg("text", { x, y: z + .46, "text-anchor": "middle", class: "estacao-rotulo" }, rotulo);
      pontos.set(id, ponto);
    }
  }
  return { pontos, areas };
}
