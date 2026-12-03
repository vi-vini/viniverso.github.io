import { Box3, Vector3 } from "three";

export function criarSeparacao(modelo, malhas) {
  if (malhas.length < 2) return null;
  const centro = new Box3().setFromObject(modelo).getCenter(new Vector3());
  const caixa = new Box3();
  const centroPeca = new Vector3();
  let aberta = false;
  let progresso = 0;
  const pecas = malhas.map((malha, indice) => {
    caixa.setFromObject(malha).getCenter(centroPeca);
    const direcao = centroPeca.clone().sub(centro);
    if (direcao.lengthSq() < 0.001) {
      const angulo = indice * Math.PI * (3 - Math.sqrt(5));
      direcao.set(Math.cos(angulo), 0.25, Math.sin(angulo));
    }
    direcao.normalize().multiplyScalar(0.7);
    const origem = malha.position.clone();
    const destino = malha.parent.worldToLocal(malha.getWorldPosition(new Vector3()).add(direcao));
    return { malha, origem, destino };
  });

  return {
    get aberta() { return aberta; },
    definir(valor) { aberta = valor; },
    atualizar(dt) {
      const alvo = aberta ? 1 : 0;
      if (progresso === alvo) return;
      progresso += Math.sign(alvo - progresso) * Math.min(Math.abs(alvo - progresso), dt * 2.2);
      const suave = progresso * progresso * (3 - 2 * progresso);
      for (const { malha, origem, destino } of pecas) malha.position.lerpVectors(origem, destino, suave);
    },
  };
}
