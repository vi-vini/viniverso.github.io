import {
  CanvasTexture, Euler, Matrix3, Matrix4, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector3,
} from "three";
import { DecalGeometry } from "three/addons/geometries/DecalGeometry.js";

const TAMANHO = new Vector3(0.29, 0.29, 0.09);
const ZERO = new Vector3();
const CIMA = new Vector3(0, 1, 0);

function pincel() {
  const tela = document.createElement("canvas");
  tela.width = tela.height = 64;
  const ctx = tela.getContext("2d");
  const tinta = ctx.createRadialGradient(32, 32, 10, 32, 32, 30);
  tinta.addColorStop(0, "#ffe3a3");
  tinta.addColorStop(0.65, "#ff994de8");
  tinta.addColorStop(1, "#d95b3600");
  ctx.fillStyle = tinta;
  ctx.fillRect(0, 0, 64, 64);
  const textura = new CanvasTexture(tela);
  textura.colorSpace = SRGBColorSpace;
  return textura;
}

export function criarPintura(limite) {
  const material = new MeshStandardMaterial({
    map: pincel(), roughness: 0.9, transparent: true, depthWrite: false, polygonOffset: true,
    polygonOffsetFactor: -4, polygonOffsetUnits: -2,
  });
  const marcas = [];
  const ultimaPosicao = new Vector3();
  const normal = new Vector3();
  const matrizNormal = new Matrix3();
  const matriz = new Matrix4();
  const orientacao = new Euler();
  let ultimaMalha = null;

  function remover(marca) {
    marca.removeFromParent();
    marca.geometry.dispose();
  }

  return {
    get quantidade() { return marcas.length; },
    comecarTraco() { ultimaMalha = null; },
    pintar({ object: malha, point, face }, direcao) {
      if (!face || (ultimaMalha === malha && ultimaPosicao.distanceToSquared(point) < 0.009)) return;
      normal.copy(face.normal).applyNormalMatrix(matrizNormal.getNormalMatrix(malha.matrixWorld));
      if (normal.dot(direcao) > 0) normal.negate();
      orientacao.setFromRotationMatrix(matriz.lookAt(normal, ZERO, CIMA));
      const geometria = new DecalGeometry(malha, point, orientacao, TAMANHO);
      if (geometria.attributes.position.count === 0) {
        geometria.dispose();
        return;
      }
      geometria.applyMatrix4(matriz.copy(malha.matrixWorld).invert());
      const marca = new Mesh(geometria, material);
      marca.name = "Marca de pintura";
      malha.add(marca);
      marcas.push(marca);
      ultimaPosicao.copy(point);
      ultimaMalha = malha;
      if (marcas.length > limite) remover(marcas.shift());
    },
    limpar() {
      marcas.forEach(remover);
      marcas.length = 0;
      ultimaMalha = null;
    },
  };
}
