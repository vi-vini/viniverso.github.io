import { CircleGeometry, Color, DoubleSide, Mesh, MeshStandardMaterial } from "three";

export function criarPoca({ centro, chao }) {
  const amostras = [[0, 0], [-1.1, 0], [1.1, 0], [0, -0.8], [0, 0.8]];
  let melhor = null;
  for (const [dx, dz] of [[0, 0], [-0.9, 0], [0, 0.9], [-0.9, 0.9], [0.9, -0.9]]) {
    const x = centro.x + dx;
    const z = centro.z + dz;
    const alturas = amostras.map(([a, b]) => chao(x + a, centro.y + 1.3, z + b, 2.6));
    if (alturas.includes(null)) continue;
    const topo = Math.max(...alturas);
    const variacao = topo - Math.min(...alturas);
    if (!melhor || variacao < melhor.variacao) melhor = { x, z, topo, variacao };
  }
  if (!melhor || melhor.variacao > 0.7) return null;

  const geometria = new CircleGeometry(1, 48).rotateX(-Math.PI / 2);
  const material = new MeshStandardMaterial({
    color: new Color(0x267679), emissive: new Color(0x143b45), emissiveIntensity: 0.5,
    roughness: 0.29, metalness: 0.13, side: DoubleSide, opacity: 0.83, transparent: true, depthWrite: false,
    // A superfície plana pode desenhar os dois lados no mesmo passe.
    forceSinglePass: true,
  });
  // borda que se dissolve no chão e reflexo de céu nos ângulos rasantes: a poça deixa de parecer um adesivo
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 pocaLocal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\npocaLocal = position.xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 pocaLocal;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        float rPoca = length(pocaLocal);
        diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 0.85, rPoca));
        diffuseColor.a *= 1.0 - smoothstep(0.78, 1.0, rPoca);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float rasante = pow(1.0 - abs(dot(normalize(vViewPosition), vec3(viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)))), 3.0);
        totalEmissiveRadiance += vec3(0.42, 0.55, 0.6) * rasante * 0.6;`);
  };
  material.customProgramCacheKey = () => "poca-borda";
  const malha = new Mesh(geometria, material);
  malha.name = "Poça experimental";
  malha.position.set(melhor.x, melhor.topo + 0.045, melhor.z);
  malha.scale.set(1.16, 1, 0.85);
  malha.updateMatrixWorld(true);
  return malha;
}
