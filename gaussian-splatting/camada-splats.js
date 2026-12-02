import { SparkRenderer, SplatMesh } from "@sparkjsdev/spark";

export function adicionarScan({ renderer, scene, url, lodSplatCount, onDirty, onProgress }) {
  const spark = new SparkRenderer({
    renderer, lodSplatCount, onDirty, lodRaycast: 0, maxStdDev: Math.sqrt(5),
  });
  const scan = new SplatMesh({ url, lod: true, nonLod: false, raycastable: false, onProgress });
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
