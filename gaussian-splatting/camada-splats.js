import { SparkRenderer, SplatMesh } from "@sparkjsdev/spark";

export function adicionarScan({ renderer, scene, url, paginado, lodSplatCount, maxPagedSplats, onDirty, onProgress }) {
  const spark = new SparkRenderer({
    renderer, lodSplatCount, maxPagedSplats, onDirty, lodRaycast: 0, maxStdDev: Math.sqrt(5),
  });
  const formato = paginado ? { paged: true } : { lod: true, nonLod: false, onProgress };
  const scan = new SplatMesh({ url, ...formato, raycastable: false });
  scene.add(spark, scan);

  // Deixe a cena e o renderer com quem os criou, inclusive ao trocar de scan.
  function descartar() {
    scan.removeFromParent();
    spark.removeFromParent();
    spark.dispose();
    void scan.initialized.then(() => scan.dispose(), () => scan.dispose());
  }

  return { spark, scan, descartar };
}
