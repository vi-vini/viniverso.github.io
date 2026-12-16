// Cena comum: mesma luz, mesmo céu, mesmo chão e mesma câmera para qualquer gerador.
// WebGL2 (three 0.170, igual ao jogo) ou WebGPU (three 0.187, igual ao experimento cena1-nanite).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export async function criarCena(canvas, { webgpu = false } = {}) {
  let renderer, motor;
  if (webgpu) {
    renderer = new THREE.WebGPURenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    await renderer.init();
    motor = renderer.backend && renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL2 (fallback do WebGPURenderer)';
  } else {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    motor = 'WebGL2';
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = webgpu ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

  const cena = new THREE.Scene();
  const ceu = new THREE.Color('#c8d2cf');
  cena.background = ceu;
  cena.fog = new THREE.Fog(ceu, 200, 900);

  const hemi = new THREE.HemisphereLight('#e6eef2', '#5e5240', 1.15);
  const sol = new THREE.DirectionalLight('#fff0d8', 2.7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
  cena.add(hemi, sol, sol.target);

  // chão: disco com textura de terra procedural
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), img = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 92 + Math.random() * 28; img.data.set([v * 0.95, v * 0.84, v * 0.66, 255], i * 4); }
  g.putImageData(img, 0, 0);
  const texChao = new THREE.CanvasTexture(c); texChao.wrapS = texChao.wrapT = THREE.RepeatWrapping; texChao.colorSpace = THREE.SRGBColorSpace; texChao.repeat.set(60, 60);
  const chao = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshStandardMaterial({ map: texChao, roughness: 1, color: '#9a8a70' }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; chao.name = 'chao';
  cena.add(chao);

  const agua = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshStandardMaterial({ color: '#3d5a52', roughness: 0.15, metalness: 0, transparent: true, opacity: 0.62, depthWrite: false }));
  agua.rotation.x = -Math.PI / 2; agua.visible = false; agua.name = 'agua'; agua.renderOrder = 2;
  cena.add(agua);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 4000);
  camera.position.set(0, 5, 20);
  const controles = new OrbitControls(camera, canvas);
  controles.enableDamping = true; controles.dampingFactor = 0.08;
  controles.target.set(0, 4, 0);

  const estado = { renderer, cena, camera, controles, sol, hemi, chao, agua, motor, webgpu, escala: 10 };

  /** Dimensiona chão, sombra e névoa para o tamanho do assunto (altura H, raio do terreno R). */
  estado.ajustarEscala = (H, R = H * 3) => {
    estado.escala = H;
    chao.scale.setScalar(Math.max(R * 4, H * 8));
    texChao.repeat.set(chao.scale.x / 2.5, chao.scale.x / 2.5);
    agua.scale.setScalar(Math.max(R * 4, H * 8));
    const s = Math.max(R, H) * 1.2;
    sol.position.set(-0.55 * s * 2, 1.2 * s * 2, 0.75 * s * 2);
    sol.target.position.set(0, H * 0.35, 0);
    const cam = sol.shadow.camera;
    cam.left = -s; cam.right = s; cam.top = s; cam.bottom = -s; cam.near = 0.1; cam.far = s * 8; cam.updateProjectionMatrix();
    cena.fog.near = Math.max(R, H) * 6; cena.fog.far = Math.max(R, H) * 20;
    camera.near = Math.max(0.01, H * 0.004); camera.far = Math.max(R, H) * 40; camera.updateProjectionMatrix();
  };

  /** Enquadra a caixa de frente (+Z), ocupando ~90% da tela (preferência do projeto para vistas 3D). */
  estado.enquadrar = (caixa, preenchimento = 0.9) => {
    const mn = caixa.min ?? new THREE.Vector3(...caixa.mn), mx = caixa.max ?? new THREE.Vector3(...caixa.mx);
    const centro = mn.clone().add(mx).multiplyScalar(0.5), tam = mx.clone().sub(mn);
    const fov = THREE.MathUtils.degToRad(camera.fov), asp = camera.aspect;
    const dH = (tam.y / preenchimento) / (2 * Math.tan(fov / 2)), dW = (Math.max(tam.x, tam.z) / preenchimento) / (2 * Math.tan(fov / 2) * asp);
    const d = Math.max(dH, dW) + tam.z * 0.15;
    // a barra do topo cobre ~1/6 da tela: o alvo sobe um pouco para o objeto descer para a área livre
    const alvo = centro.clone(); alvo.y += tam.y * 0.06;
    camera.position.set(alvo.x, alvo.y, centro.z + d);
    controles.target.copy(alvo);
    camera.updateProjectionMatrix();
    controles.update();
  };

  estado.redimensionar = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  estado.redimensionar();
  addEventListener('resize', estado.redimensionar);

  /** Nome da GPU (quando o navegador informa). */
  estado.gpu = () => {
    try {
      if (!webgpu) {
        const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
        return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      }
      const a = renderer.backend?.adapter?.info;
      return a ? [a.vendor, a.architecture, a.description].filter(Boolean).join(' ') || 'WebGPU (sem nome)' : 'WebGPU';
    } catch { return 'desconhecida'; }
  };
  return estado;
}
