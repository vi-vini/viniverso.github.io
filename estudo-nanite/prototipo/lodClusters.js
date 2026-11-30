// lodClusters.js
import * as THREE from "three";

/**
 * MalhaLOD – LOD por clusters com culling de frustum e cone.
 *
 * dados = {
 *   posicoes: Float32Array,
 *   normais: Float32Array,
 *   uvs: Float32Array,
 *   indices: Uint32Array,               // todos os triângulos (64 por cluster)
 *   lods: [ { primeiroTri, numTri, primeiroCluster, numClusters, erro } , … ],
 *   clusters: Float32Array               // 8 floats por cluster:
 *                                        // [cx,cy,cz,raio, coneX,coneY,coneZ,coneCorte]
 * }
 *
 * material – material THREE padrão.
 * opcoes = { limiarPixels = 1.0 }
 */
export class MalhaLOD extends THREE.Mesh {
    constructor(dados, material, { limiarPixels = 1.0 } = {}) {
        // cria a geometria estática (atributos não mudam)
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(dados.posicoes, 3));
        geometry.setAttribute('normal', new THREE.BufferAttribute(dados.normais, 3));
        if (dados.uvs) geometry.setAttribute('uv', new THREE.BufferAttribute(dados.uvs, 2));

        // buffer de índices máximo (todos os triângulos)
        const indiceMax = dados.indices.length;
        const indiceBuffer = new Uint32Array(indiceMax);
        geometry.setIndex(new THREE.BufferAttribute(indiceBuffer, 1));

        super(geometry, material);

        // -------------------------------------------------
        // Armazenamento dos dados de entrada (não mutáveis)
        this._dados = dados;
        this._limiarPixels = limiarPixels;

        // estatísticas expostas
        this.stats = {
            nivel: -1,
            clustersVisiveis: 0,
            triangulos: 0
        };

        // objetos reutilizáveis (evita alocação por frame)
        this._frustum = new THREE.Frustum();
        this._projScreenMatrix = new THREE.Matrix4();
        this._camPos = new THREE.Vector3();
        this._esferaWorld = new THREE.Sphere();
        this._vecTmp = new THREE.Vector3();
        this._coneDir = new THREE.Vector3();

        // pre‑calc da esfera de bound da geometria (local)
        this.geometry.computeBoundingSphere();
        this._esferaLocal = this.geometry.boundingSphere.clone();
    }

    /**
     * Atualiza o LOD e o índice de desenho.
     * @param {THREE.Camera} camera
     * @param {number} larguraTela
     * @param {number} alturaTela
     */
    atualizar(camera, larguraTela, alturaTela) {
        // ---- 1. esfera do objeto em world space + frustum culling
        const scale = this.matrixWorld.getMaxScaleOnAxis(); // escala uniforme assumida
        this._esferaWorld.center.copy(this._esferaLocal.center).applyMatrix4(this.matrixWorld);
        this._esferaWorld.radius = this._esferaLocal.radius * scale;

        // frustum da câmera
        this._projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        this._frustum.setFromProjectionMatrix(this._projScreenMatrix);

        if (!this._frustum.intersectsSphere(this._esferaWorld)) {
            // fora do view – nada a desenhar
            this.geometry.setDrawRange(0, 0);
            this.stats.nivel = -1;
            this.stats.clustersVisiveis = 0;
            this.stats.triangulos = 0;
            return;
        }

        // ---- 2. escolha do nível de detalhe
        const fov = THREE.MathUtils.degToRad(camera.fov);
        const camPosWorld = this._camPos.setFromMatrixPosition(camera.matrixWorld);
        const distancia = camPosWorld.distanceTo(this._esferaWorld.center);
        const erroMundo = this._esferaWorld.radius; // usa raio como medida base
        const erroPixels = (erroMundo / distancia) * (1 / Math.tan(fov / 2)) * (alturaTela / 2);

        // procura último nível cujo erroPixels <= limiar
        let nivelEscolhido = -1;
        const lods = this._dados.lods;
        for (let i = lods.length - 1; i >= 0; i--) {
            const erroLOD = lods[i].erro;
            const erroLODpix = (erroLOD / distancia) * (1 / Math.tan(fov / 2)) * (alturaTela / 2);
            if (erroLODpix <= this._limiarPixels) {
                nivelEscolhido = i;
                break;
            }
        }
        if (nivelEscolhido === -1) nivelEscolhido = 0; // fallback ao mais detalhado

        const lod = lods[nivelEscolhido];
        this.stats.nivel = nivelEscolhido;

        // ---- 3. culling por cluster
        const clusters = this._dados.clusters;
        const indiceSrc = this._dados.indices;
        const indiceDst = this.geometry.index.array; // Uint32Array pre‑alocado
        let dstPtr = 0;
        let clustersVisiveis = 0;

        const primeiroCluster = lod.primeiroCluster;
        const numClusters = lod.numClusters;

        for (let i = 0; i < numClusters; i++) {
            const base = (primeiroCluster + i) * 8;
            const cx = clusters[base];
            const cy = clusters[base + 1];
            const cz = clusters[base + 2];
            const raio = clusters[base + 3];
            const coneX = clusters[base + 4];
            const coneY = clusters[base + 5];
            const coneZ = clusters[base + 6];
            const coneCorte = clusters[base + 7];

            // esfera do cluster em world space
            this._vecTmp.set(cx, cy, cz).applyMatrix4(this.matrixWorld);
            const esferaC = this._vecTmp.clone();
            const raioC = raio * scale;
            const esfera = new THREE.Sphere(esferaC, raioC);

            // frustum culling
            if (!this._frustum.intersectsSphere(esfera)) continue;

            // cone culling
            // correção (Claude): eixo é direção (transformDirection), teste conservador do meshoptimizer usando o centro:
            // dot(centro - câmera, eixo) >= corte * |centro - câmera| + raio
            if (coneCorte < 1) {
              this._coneDir.set(coneX, coneY, coneZ).transformDirection(this.matrixWorld);
              const v = esferaC.sub(camPosWorld);
              if (v.dot(this._coneDir) >= coneCorte * v.length() + raioC) continue;
            }

            // cluster visível
            clustersVisiveis++;

            // copiar seus 64 triângulos (192 índices) para o buffer de destino
            const triInicio = (lod.primeiroTri + (i * 64)) * 3; // 3 índices por tri
            const triCount = 64 * 3;
            const srcSlice = indiceSrc.subarray(triInicio, triInicio + triCount);
            indiceDst.set(srcSlice, dstPtr);
            dstPtr += triCount;
        }

        // ---- 4. atualizar geometry
        this.geometry.setDrawRange(0, dstPtr);
        this.geometry.index.needsUpdate = true;
        // informar apenas a faixa usada (Three r170 aceita .updateRange)
        // correção (Claude): r170 usa clearUpdateRanges/addUpdateRange
        this.geometry.index.clearUpdateRanges();
        this.geometry.index.addUpdateRange(0, dstPtr);

        // ---- 5. estatísticas
        this.stats.clustersVisiveis = clustersVisiveis;
        this.stats.triangulos = dstPtr / 3;
    }
}
