import {
  Box3, BufferGeometry, CanvasTexture, Euler, Matrix3, Matrix4, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector3,
} from "three";
import { DecalGeometry } from "three/addons/geometries/DecalGeometry.js";
import { MeshBVH } from "three-mesh-bvh";

const TAMANHO = new Vector3(0.29, 0.29, 0.09);
const MEIO = TAMANHO.clone().multiplyScalar(0.5);
const MENOS_MEIO = MEIO.clone().negate();
const ZERO = new Vector3();
const CIMA = new Vector3(0, 1, 0);

function arvoreParaPintura(geometria) {
  const indice = geometria.index;
  const { start, count } = geometria.drawRange;
  if (!indice || indice.count < 7500 || geometria.groups.length || start !== 0 || count < indice.count) return null;
  if (!geometria.boundsTree) geometria.boundsTree = new MeshBVH(geometria, { indirect: true });
  return geometria.boundsTree;
}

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
  const candidatos = [];
  const indices = [];
  const limites = new Box3();
  const projetor = new Matrix4();
  const recorte = new Mesh(new BufferGeometry(), material);
  let ultimaMalha = null;

  function selecionarTriangulos(malha, ponto) {
    const geometria = malha.geometry;
    const arvore = arvoreParaPintura(geometria);
    if (!arvore) return malha;

    // A caixa em coordenadas da malha inclui todo o volume do pincel.
    // O DecalGeometry continua responsável pelo recorte exato.
    projetor.makeRotationFromEuler(orientacao).setPosition(ponto);
    projetor.premultiply(matriz.copy(malha.matrixWorld).invert());
    limites.set(MENOS_MEIO, MEIO).applyMatrix4(projetor).expandByScalar(1e-7);
    candidatos.length = 0;
    arvore.shapecast({
      intersectsBounds: caixa => caixa.intersectsBox(limites),
      intersectsRange: (inicio, quantidade) => {
        for (let i = inicio; i < inicio + quantidade; i++) candidatos.push(arvore.resolveTriangleIndex(i));
        return false;
      },
    });
    candidatos.sort((a, b) => a - b);
    indices.length = 0;
    for (const triangulo of candidatos) {
      const i = triangulo * 3;
      indices.push(geometria.index.getX(i), geometria.index.getX(i + 1), geometria.index.getX(i + 2));
    }
    recorte.geometry.setAttribute("position", geometria.attributes.position);
    if (geometria.attributes.normal) recorte.geometry.setAttribute("normal", geometria.attributes.normal);
    else recorte.geometry.deleteAttribute("normal");
    recorte.geometry.setIndex(indices);
    recorte.matrixWorld.copy(malha.matrixWorld);
    return recorte;
  }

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
      const alvo = selecionarTriangulos(malha, point);
      const geometria = new DecalGeometry(alvo, point, orientacao, TAMANHO);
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
