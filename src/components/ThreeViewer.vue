<template>
  <div ref="containerRef" class="three-container"></div>
  <ModelDetailModal
    :show="showModal"
    :title="modalTitle"
    :content="modalContent"
    @close="closeModal"
  />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useThreeScene } from '../composables/useThreeScene'
import { useModelLoader } from '../composables/useModelLoader'
import { useModelInteraction } from '../composables/useModelInteraction'
import ModelDetailModal from './ModelDetailModal.vue'
import type * as THREE from 'three'

interface Props {
  modelUrl?: string
  modelName?: string
  enableGrid?: boolean
  enableAxes?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelUrl: '/test3_result-0.obj',
  modelName: '大米模型',
  enableGrid: true,
  enableAxes: true
})

const containerRef = ref<HTMLDivElement | null>(null)
const showModal = ref(false)
const modalTitle = ref('模型详情')
const modalContent = ref('')

// 初始化 Three.js 场景
const threeScene = useThreeScene(containerRef, {
  enableGrid: props.enableGrid,
  enableAxes: props.enableAxes
})

let modelLoader: ReturnType<typeof useModelLoader>
let interaction: ReturnType<typeof useModelInteraction>

const closeModal = () => {
  showModal.value = false
}

const handleModelClick = (object: THREE.Object3D) => {
  // 查找模型的根节点，获取 userData
  let current = object
  while (current.parent && current.parent.type !== 'Scene') {
    current = current.parent
  }
  
  const modelData = current.userData
  modalTitle.value = modelData.name || '模型详情'
  modalContent.value = `${modelData.name || '模型'} - build by niu

这是一个使用 Three.js 加载的 OBJ 格式 3D 模型。

模型特点：
- 蓝色高光材质
- 自适应相机视角
- 支持鼠标交互旋转、缩放`
  showModal.value = true
}

const initScene = () => {
  // 初始化场景
  threeScene.init()

  // 初始化模型加载器
  modelLoader = useModelLoader(threeScene.scene, threeScene.camera())

  // 加载模型
  modelLoader.loadOBJModel(
    {
      url: props.modelUrl,
      name: props.modelName,
      labelText: `${props.modelName} - build by niu`,
      userData: {
        description: '这是一个 3D 模型',
        author: 'niu'
      }
    },
    {
      onProgress: (percent) => {
        console.log(`加载进度: ${percent.toFixed(2)}%`)
      },
      onSuccess: (object) => {
        console.log('模型加载成功', object)
      },
      onError: (error) => {
        console.error('模型加载失败', error)
      }
    }
  )

  // 初始化交互
  interaction = useModelInteraction(
    containerRef,
    threeScene.scene,
    threeScene.camera,
    threeScene.renderer
  )

  // 设置交互回调
  interaction.setCallbacks({
    onClick: handleModelClick
  })

  // 启用交互
  interaction.enable()
}

onMounted(() => {
  initScene()
})

onUnmounted(() => {
  interaction?.disable()
  threeScene.dispose()
})
</script>

<style scoped>
.three-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.three-container canvas {
  display: block;
}

/* 文本标签样式（全局样式） */
:deep(.label) {
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  padding: 6px 12px;
  background: rgba(0, 170, 255, 0.8);
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  user-select: none;
  white-space: nowrap;
}
</style>
