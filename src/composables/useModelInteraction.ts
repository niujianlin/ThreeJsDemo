import { ref } from 'vue'
import * as THREE from 'three'

export interface InteractionCallbacks {
  onClick?: (object: THREE.Object3D, event: MouseEvent) => void
  onHover?: (object: THREE.Object3D | null, event: MouseEvent) => void
}

export function useModelInteraction(
  containerRef: ReturnType<typeof ref<HTMLDivElement | null>>,
  scene: THREE.Scene,
  camera: () => THREE.PerspectiveCamera,
  renderer: () => THREE.WebGLRenderer
) {
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()
  const hoveredObject = ref<THREE.Object3D | null>(null)

  let callbacks: InteractionCallbacks = {}

  /**
   * 设置交互回调
   */
  const setCallbacks = (newCallbacks: InteractionCallbacks) => {
    callbacks = { ...callbacks, ...newCallbacks }
  }

  /**
   * 处理点击事件
   */
  const handleClick = (event: MouseEvent) => {
    const intersectedObject = getIntersectedObject(event)
    if (intersectedObject && callbacks.onClick) {
      callbacks.onClick(intersectedObject, event)
    }
  }

  /**
   * 处理鼠标移动事件（悬停）
   */
  const handleMouseMove = (event: MouseEvent) => {
    const intersectedObject = getIntersectedObject(event)
    
    if (intersectedObject !== hoveredObject.value) {
      hoveredObject.value = intersectedObject
      if (callbacks.onHover) {
        callbacks.onHover(intersectedObject, event)
      }
    }
  }

  /**
   * 获取鼠标点击/悬停的对象
   */
  const getIntersectedObject = (event: MouseEvent): THREE.Object3D | null => {
    const cam = camera()
    const rend = renderer()
    if (!cam || !rend) return null

    const rect = rend.domElement.getBoundingClientRect()
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    raycaster.setFromCamera(mouse, cam)
    const intersects = raycaster.intersectObjects(scene.children, true)

    if (intersects.length > 0) {
      // 过滤掉辅助对象，只返回网格对象
      const meshHit = intersects.find(item => item.object instanceof THREE.Mesh)
      return meshHit ? meshHit.object : null
    }

    return null
  }

  /**
   * 启用交互
   */
  const enable = () => {
    if (!containerRef.value) return
    containerRef.value.addEventListener('click', handleClick)
    containerRef.value.addEventListener('mousemove', handleMouseMove)
  }

  /**
   * 禁用交互
   */
  const disable = () => {
    if (!containerRef.value) return
    containerRef.value.removeEventListener('click', handleClick)
    containerRef.value.removeEventListener('mousemove', handleMouseMove)
  }

  return {
    hoveredObject,
    setCallbacks,
    enable,
    disable,
    getIntersectedObject
  }
}
