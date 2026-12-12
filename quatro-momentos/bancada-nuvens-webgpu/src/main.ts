import {
  Color,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Vector3
} from 'three'
import {
  applyCloudTypePreset,
  assertWebGPUSupported,
  createCloudsIntegration,
  createJitterTexture,
  loadBakedCloudTextures
} from 'three-clouds-webgpu'
import { mrt, normalView, output, pass } from 'three/tsl'
import { RenderPipeline, WebGPURenderer } from 'three/webgpu'

import { AtmosphereContext, SkyNode } from '@takram/three-atmosphere/webgpu'

import { assetUrls } from './assets'

const canvas = document.querySelector('canvas')!
const status = document.querySelector<HTMLParagraphElement>('#status')!
const controller = new AbortController()
const EARTH_RADIUS_METRES = 6378137
const ANIMATION_SPEED = 1
const params = new URLSearchParams(location.search)
const types = ['stratocumulusDeck', 'overcastSheet', 'mixedSky'] as const
const cloudType = types.find(name => name === params.get('tipo')) ?? types[0]
const quality = params.get('q') === 'lowEnd' ? 'lowEnd' : 'low'
for (const [id, key, value] of [
  ['cloud-type', 'tipo', cloudType], ['quality', 'q', quality]
] as const) {
  const select = document.querySelector<HTMLSelectElement>(`#${id}`)!
  select.value = value
  select.addEventListener('change', () => {
    const url = new URL(location.href)
    url.searchParams.set(key, select.value)
    location.assign(url.href)
  }, { signal: controller.signal })
}
let stopped = false
let disposeApp = (): void => {}

function report(state: string, message: string): void {
  status.dataset.state = state
  status.textContent = message
  if (state === 'error') {
    document.querySelector<HTMLElement>('#metric')!.textContent = 'Sem medição: WebGPU não abriu.'
    document.querySelectorAll<HTMLButtonElement | HTMLSelectElement>('aside button, aside select')
      .forEach(control => { control.disabled = true })
  }
}

function stop(): void {
  if (stopped) return
  stopped = true
  controller.abort()
  disposeApp()
  if (status.dataset.state !== 'error') report('stopped', 'Bancada encerrada')
}

async function start(): Promise<() => void> {
  const renderer = new WebGPURenderer({ canvas, antialias: false })
  const cleanup: Array<() => void> = [() => renderer.dispose()]
  const dispose = (): void => {
    for (const release of cleanup.splice(0).reverse()) release()
  }
  try {
    await renderer.init()
    controller.signal.throwIfAborted()
    assertWebGPUSupported(renderer)
    const gpuDevice = (renderer.backend as unknown as {
      device?: { lost?: Promise<{ message?: string }> }
    }).device
    void gpuDevice?.lost?.then(info => {
      if (!stopped) {
        console.warn('Dispositivo WebGPU perdido:', info.message)
        report('error', 'WebGPU foi interrompido neste navegador. Teste no Chrome com aceleração de hardware ou abra o céu leve da cena 2.')
        stop()
      }
    })
    renderer.toneMapping = NeutralToneMapping
    renderer.toneMappingExposure = 1
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(innerWidth, innerHeight)

    const camera = new PerspectiveCamera(50, innerWidth / innerHeight, 1, 1e8)
    camera.position.set(0, EARTH_RADIUS_METRES + 80, 0)
    let yaw = -Math.PI / 2
    let pitch = 0.16
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    const scene = new Scene()
    scene.background = new Color(0)
    const groundGeometry = new SphereGeometry(EARTH_RADIUS_METRES, 64, 32)
    const groundMaterial = new MeshBasicMaterial({ color: '#40534e' })
    scene.add(new Mesh(groundGeometry, groundMaterial))
    cleanup.push(
      () => groundGeometry.dispose(),
      () => groundMaterial.dispose()
    )

    const atmosphere = new AtmosphereContext()
    atmosphere.camera = camera
    atmosphere.raymarchScattering = false
    cleanup.push(() => atmosphere.dispose())
    const scenePass = pass(scene, camera, { samples: 0 })
    scenePass.setMRT(mrt({ output, normal: normalView }))
    cleanup.push(() => scenePass.dispose())

    report('loading', 'Carregando quatro volumes e texturas…')
    const baked = await loadBakedCloudTextures(assetUrls(), {
      signal: controller.signal
    })
    cleanup.push(() =>
      Object.values(baked).forEach(texture => texture.dispose())
    )
    controller.signal.throwIfAborted()
    const jitter = createJitterTexture()
    cleanup.push(() => jitter.dispose())
    const integration = createCloudsIntegration({
      renderer,
      camera,
      atmosphere,
      scenePass,
      lighting: 'post',
      textures: { ...baked, stbnTexture: jitter },
      sunDirection: new Vector3(1, 0.12, 0.2).normalize()
    })
    cleanup.push(() => integration.dispose())
    integration.context.qualityPreset = quality
    applyCloudTypePreset(integration.context, cloudType)
    let dragging = false, lastX = 0, lastY = 0
    canvas.addEventListener('pointerdown', event => {
      dragging = true; lastX = event.clientX; lastY = event.clientY
      canvas.setPointerCapture(event.pointerId)
    }, { signal: controller.signal })
    canvas.addEventListener('pointermove', event => {
      if (!dragging) return
      yaw -= (event.clientX - lastX) * 0.004
      pitch = Math.max(-1.2, Math.min(1.3, pitch - (event.clientY - lastY) * 0.004))
      lastX = event.clientX; lastY = event.clientY
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      integration.resetHistory()
    }, { signal: controller.signal })
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
      canvas.addEventListener(name, () => { dragging = false }, { signal: controller.signal })
    const sky = integration.aerial.skyNode
    if (!(sky instanceof SkyNode)) throw new Error('Expected a daytime SkyNode')
    sky.showStars = false
    sky.showMoon = false
    const inspection = integration.diagnostics()
    console.table(inspection.diagnostics)
    if (
      inspection.readiness.configuration === 'invalid' ||
      inspection.readiness.assets !== 'ready'
    ) {
      throw new Error('Cloud setup is not ready; inspect the diagnostic table')
    }
    const pipeline = new RenderPipeline(renderer)
    pipeline.outputNode = integration.output
    cleanup.push(() => pipeline.dispose())

    let timeSeconds = 0
    let frame = 0
    let previousTime: number | undefined
    let paused = false
    const cloudsToggle =
      document.querySelector<HTMLButtonElement>('#clouds-toggle')!
    cloudsToggle.addEventListener(
      'click',
      () => {
        integration.context.enabled = !integration.context.enabled
        cloudsToggle.setAttribute(
          'aria-pressed',
          String(integration.context.enabled)
        )
        cloudsToggle.textContent = integration.context.enabled
          ? 'Nuvens ligadas'
          : 'Nuvens desligadas'
        integration.resetHistory()
      },
      { signal: controller.signal }
    )
    cloudsToggle.disabled = false
    const pause = document.querySelector<HTMLButtonElement>('#pause')!
    pause.addEventListener(
      'click',
      () => {
        paused = !paused
        pause.textContent = paused ? 'Continuar' : 'Pausar'
      },
      { signal: controller.signal }
    )
    document.querySelector('#seek')!.addEventListener(
      'click',
      () => {
        timeSeconds = 0
        frame = 0
        integration.resetHistory()
      },
      { signal: controller.signal }
    )
    window.addEventListener(
      'resize',
      () => {
        camera.aspect = innerWidth / innerHeight
        camera.updateProjectionMatrix()
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
        renderer.setSize(innerWidth, innerHeight)
        integration.resetHistory()
      },
      { signal: controller.signal }
    )

    cleanup.push(() => {
      void renderer.setAnimationLoop(null)
    })
    const intervals: number[] = []
    const metric = document.querySelector<HTMLElement>('#metric')!
    await renderer.setAnimationLoop(milliseconds => {
      try {
        const deltaSeconds =
          previousTime == null ? 0 : (milliseconds - previousTime) / 1000
        previousTime = milliseconds
        if (frame > 15 && deltaSeconds > 0) {
          intervals.push(deltaSeconds * 1000)
          if (intervals.length > 60) intervals.shift()
          if (frame % 30 === 0) {
            const sorted = [...intervals].sort((a, b) => a - b)
            const median = sorted[Math.floor(sorted.length / 2)] ?? 0
            metric.textContent = `Mediana entre quadros: ${median.toFixed(1)} ms (não é tempo de GPU)`
          }
        }
        if (!paused) timeSeconds += deltaSeconds * ANIMATION_SPEED
        integration.update({ time: timeSeconds, frame: frame++ })
        pipeline.render()
        status.dataset.frames = String(frame)
      } catch (error) {
        report('error', error instanceof Error ? error.message : String(error))
        stop()
      }
    })
    controller.signal.throwIfAborted()
    report(
      'rendering',
      `Renderizando ${cloudType} em qualidade ${quality}. Arraste para olhar ao redor.`
    )
    return dispose
  } catch (error) {
    dispose()
    throw error
  }
}

document.querySelector('#stop')!.addEventListener('click', stop, {
  signal: controller.signal
})
window.addEventListener('pagehide', stop, { signal: controller.signal })
import.meta.hot?.dispose(stop)
void start().then(
  dispose => {
    disposeApp = dispose
    if (stopped) dispose()
  },
  (error: unknown) => {
    if (!stopped) {
      const detail = error instanceof Error ? error.message : String(error)
      console.warn('Falha ao iniciar WebGPU:', detail)
      report('error', detail.includes('WebGL2 backend')
        ? 'WebGPU nativo não está disponível neste navegador. Abra o céu leve da cena 2.'
        : `Não foi possível iniciar WebGPU neste aparelho: ${detail}`)
      stop()
    }
  }
)
