import * as THREE from 'three'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'

export interface ModelConfig {
  url: string
  name?: string
  color?: number
  shininess?: number
  specular?: number
  labelText?: string
  labelPosition?: { x: number; y: number; z: number }
  userData?: Record<string, any>
}

export interface LoadCallbacks {
  onProgress?: (percent: number) => void
  onSuccess?: (object: THREE.Group) => void
  onError?: (error: any) => void
  shouldContinue?: () => boolean // 用于检查是否应该继续加载
}

export function useModelLoader(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) {
  /**
   * 清理模型资源
   */
  const disposeObject = (object: THREE.Object3D) => {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose()
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose())
        } else {
          child.material.dispose()
        }
      }
    })
  }

  /**
   * 加载 OBJ 模型
   */
  const loadOBJModel = (
    config: ModelConfig,
    callbacks?: LoadCallbacks
  ) => {
    const {
      url,
      name = 'Model',
      color = 0x00aaff,
      shininess = 100,
      specular = 0x444444,
      labelText,
      labelPosition,
      userData = {}
    } = config

    const loader = new OBJLoader()

    loader.load(
      url,
      (object) => {
        console.log(`模型加载成功: ${name}`, object)

        // 检查是否应该继续处理（可能用户已切换到其他模型）
        if (callbacks?.shouldContinue && !callbacks.shouldContinue()) {
          console.log(`模型 ${name} 加载完成但已不需要，不添加到场景`)
          disposeObject(object)
          return
        }

        // 设置模型名称
        object.name = name

        // 设置用户数据
        object.userData = { ...userData, name }

        // 为模型添加材质
        object.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.material = new THREE.MeshPhongMaterial({
              color,
              shininess,
              specular
            })
          }
        })

        // 计算模型边界盒
        const box = new THREE.Box3().setFromObject(object)
        const center = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())

        // 将模型移到中心
        object.position.x = -center.x
        object.position.y = -center.y
        object.position.z = -center.z

        // 添加文本标签
        if (labelText) {
          const label = createLabel(labelText)
          const pos = labelPosition || { x: size.x / 2 + 0.5, y: 0, z: 0 }
          label.position.set(pos.x, pos.y, pos.z)
          object.add(label)
        }

        // 调整相机位置以适应模型大小
        adjustCameraToModel(camera, size)

        // 添加到场景
        scene.add(object)

        // 成功回调
        callbacks?.onSuccess?.(object)
      },
      (xhr) => {
        const percent = (xhr.loaded / xhr.total) * 100
        console.log(`模型加载进度: ${percent.toFixed(2)}%`)
        callbacks?.onProgress?.(percent)
      },
      (error) => {
        console.error('模型加载失败:', error)
        callbacks?.onError?.(error)
      }
    )
  }

  /**
   * 加载 GLTF/GLB 模型
   */
  const loadGLTFModel = (
    config: ModelConfig,
    callbacks?: LoadCallbacks
  ) => {
    const {
      url,
      name = 'Model',
      labelText,
      labelPosition,
      userData = {}
    } = config

    const loader = new GLTFLoader()
    
    // 配置DRACO解码器
    const dracoLoader = new DRACOLoader()
    // 使用CDN提供的DRACO解码库
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
    loader.setDRACOLoader(dracoLoader)
    
    console.log(`开始加载GLTF/GLB模型: ${name}`)
    console.log('GLB URL:', url)

    loader.load(
      url,
      (gltf) => {
        const object = gltf.scene
        console.log(`GLTF模型加载成功: ${name}`, object)
        
        try {
          // 检查是否应该继续处理（可能用户已切换到其他模型）
          if (callbacks?.shouldContinue && !callbacks.shouldContinue()) {
            console.log(`GLTF模型 ${name} 加载完成但已不需要，不添加到场景`)
            disposeObject(object)
            return
          }
          
          // 设置模型名称
          object.name = name

          // 设置用户数据
          object.userData = { ...userData, name }

          // GLTF模型通常已经包含材质，不需要额外处理
          let meshCount = 0
          object.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              meshCount++
            }
          })
          
          console.log(`GLTF模型包含 ${meshCount} 个网格对象`)

          // 计算模型边界盒
          const box = new THREE.Box3().setFromObject(object)
          const center = box.getCenter(new THREE.Vector3())
          const size = box.getSize(new THREE.Vector3())
          
          console.log('=== GLTF模型信息 ===')
          console.log('模型尺寸:', size)
          console.log('模型中心:', center)
          console.log('==================')

          // 将模型移到中心
          object.position.x = -center.x
          object.position.y = -center.y
          object.position.z = -center.z

          // 添加文本标签
          if (labelText) {
            const label = createLabel(labelText)
            const pos = labelPosition || { x: size.x / 2 + 0.5, y: 0, z: 0 }
            label.position.set(pos.x, pos.y, pos.z)
            object.add(label)
          }

          // 调整相机位置以适应模型大小
          adjustCameraToModel(camera, size)
          console.log('相机位置已调整为:', camera.position)

          // 添加到场景
          scene.add(object)

          // 成功回调
          callbacks?.onSuccess?.(object)
        } catch (error) {
          console.error('处理GLTF模型时出错:', error)
          callbacks?.onError?.(error)
        }
      },
      (xhr) => {
        const percent = (xhr.loaded / xhr.total) * 100
        console.log(`GLTF加载进度: ${percent.toFixed(2)}%`)
        callbacks?.onProgress?.(percent)
      },
      (error) => {
        console.error('GLTF模型加载失败:', error)
        callbacks?.onError?.(error)
      }
    )
  }

  /**
   * 创建文本标签
   */
  const createLabel = (text: string): CSS2DObject => {
    const labelDiv = document.createElement('div')
    labelDiv.className = 'label'
    labelDiv.textContent = text
    return new CSS2DObject(labelDiv)
  }

  /**
   * 调整相机位置以适应模型
   */
  const adjustCameraToModel = (
    camera: THREE.PerspectiveCamera,
    modelSize: THREE.Vector3
  ) => {
    const maxDim = Math.max(modelSize.x, modelSize.y, modelSize.z)
    const fov = camera.fov * (Math.PI / 180)
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2))
    cameraZ *= 1.5 // 添加边距
    camera.position.set(cameraZ, cameraZ, cameraZ)
    camera.lookAt(0, 0, 0)
  }

  /**
   * 从场景中移除模型
   */
  const removeModel = (modelName: string) => {
    const model = scene.getObjectByName(modelName)
    if (model) {
      // 清理几何体、材质和标签
      model.traverse((child) => {
        // 清理 CSS2D 标签
        if (child instanceof CSS2DObject) {
          child.removeFromParent()
          // 清理 DOM 元素
          if (child.element && child.element.parentNode) {
            child.element.parentNode.removeChild(child.element)
          }
        }
      })
      // 清理模型资源
      disposeObject(model)
      // 从场景中移除模型
      scene.remove(model)
    }
  }

  return {
    loadOBJModel,
    loadGLTFModel,
    createLabel,
    removeModel
  }
}
