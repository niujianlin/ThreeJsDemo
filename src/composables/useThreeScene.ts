import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'

export interface ThreeSceneOptions {
  backgroundColor?: number
  enableGrid?: boolean
  enableAxes?: boolean
  cameraFov?: number
  cameraNear?: number
  cameraFar?: number
}

export function useThreeScene(
  containerRef: ReturnType<typeof ref<HTMLDivElement | null>>,
  options: ThreeSceneOptions = {}
) {
  const {
    backgroundColor = 0x1a1a1a,
    enableGrid = true,
    enableAxes = true,
    cameraFov = 75,
    cameraNear = 0.1,
    cameraFar = 1000
  } = options

  const scene = new THREE.Scene()
  let camera: THREE.PerspectiveCamera
  let renderer: THREE.WebGLRenderer
  let labelRenderer: CSS2DRenderer
  let controls: OrbitControls
  let animationFrameId: number

  const init = () => {
    if (!containerRef.value) return

    // 设置场景背景
    scene.background = new THREE.Color(backgroundColor)

    // 创建相机
    const width = containerRef.value.clientWidth
    const height = containerRef.value.clientHeight
    camera = new THREE.PerspectiveCamera(cameraFov, width / height, cameraNear, cameraFar)
    camera.position.set(0, 0, 5)

    // 创建 WebGL 渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(window.devicePixelRatio)
    containerRef.value.appendChild(renderer.domElement)

    // 创建 CSS2D 渲染器（用于文本标签）
    labelRenderer = new CSS2DRenderer()
    labelRenderer.setSize(width, height)
    labelRenderer.domElement.style.position = 'absolute'
    labelRenderer.domElement.style.top = '0'
    labelRenderer.domElement.style.pointerEvents = 'none'
    containerRef.value.appendChild(labelRenderer.domElement)

    // 添加轨道控制器
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05

    // 添加光源
    setupLights()

    // 添加辅助对象
    if (enableGrid) {
      const gridHelper = new THREE.GridHelper(10, 10)
      scene.add(gridHelper)
    }

    if (enableAxes) {
      const axesHelper = new THREE.AxesHelper(5)
      scene.add(axesHelper)
    }

    // 启动动画循环
    startAnimation()

    // 监听窗口大小变化
    window.addEventListener('resize', handleResize)
  }

  const setupLights = () => {
    // 环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    // 主方向光
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 5, 5)
    scene.add(directionalLight)

    // 辅助方向光
    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4)
    directionalLight2.position.set(-5, 5, -5)
    scene.add(directionalLight2)
  }

  const startAnimation = () => {
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
      labelRenderer.render(scene, camera)
    }
    animate()
  }

  const handleResize = () => {
    if (!containerRef.value) return

    const width = containerRef.value.clientWidth
    const height = containerRef.value.clientHeight

    camera.aspect = width / height
    camera.updateProjectionMatrix()

    renderer.setSize(width, height)
    labelRenderer.setSize(width, height)
  }

  const dispose = () => {
    window.removeEventListener('resize', handleResize)

    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
    }

    if (renderer) {
      renderer.dispose()
    }

    if (controls) {
      controls.dispose()
    }

    if (labelRenderer && labelRenderer.domElement && containerRef.value) {
      containerRef.value.removeChild(labelRenderer.domElement)
    }
  }

  return {
    scene,
    camera: () => camera,
    renderer: () => renderer,
    controls: () => controls,
    init,
    dispose
  }
}
