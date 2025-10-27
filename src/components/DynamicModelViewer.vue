<template>
  <div class="model-viewer-container">
    <div ref="containerRef" class="three-container"></div>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>加载中... {{ loadingProgress }}%</p>
    </div>
    
    <!-- 模型详情弹窗 -->
    <ModelDetailModal
      :show="showModal"
      :title="modalTitle"
      @close="closeModal"
    >
      <div v-if="currentModel" class="model-info">
        <p><strong>模型名称：</strong>{{ currentModel.name }}</p>
        <p><strong>描述：</strong>{{ currentModel.description }}</p>
        <p><strong>作者：</strong>{{ currentModel.author }}</p>
        <p><strong>创建时间：</strong>{{ currentModel.createdAt }}</p>
      </div>
    </ModelDetailModal>
    
    <!-- 控制面板 -->
    <div class="control-panel">
      <h3>模型列表</h3>
      <div class="model-list">
        <button
          v-for="model in modelList"
          :key="model.id"
          :class="{ active: currentModel?.id === model.id }"
          @click="switchModel(model.id)"
        >
          {{ model.name }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useThreeScene } from '../composables/useThreeScene'
import { useModelLoader } from '../composables/useModelLoader'
import { useModelInteraction } from '../composables/useModelInteraction'
import ModelDetailModal from './ModelDetailModal.vue'
import type * as THREE from 'three'

// 模型数据接口
interface ModelInfo {
  id: number
  name: string
  url: string
  description: string
  author: string
  createdAt: string
}

const containerRef = ref<HTMLDivElement | null>(null)
const loading = ref(false)
const loadingProgress = ref(0)
const showModal = ref(false)
const modalTitle = ref('模型详情')
const currentModel = ref<ModelInfo | null>(null)
const modelList = ref<ModelInfo[]>([])

// 初始化 Three.js 场景
const threeScene = useThreeScene(containerRef, {
  enableGrid: true,
  enableAxes: true
})

let modelLoader: ReturnType<typeof useModelLoader>
let interaction: ReturnType<typeof useModelInteraction>

/**
 * 从后端获取模型列表
 */
const fetchModelList = async () => {
  try {
    // 模拟后端接口请求
    // const response = await fetch('/api/models')
    // modelList.value = await response.json()
    
    // 示例数据（实际使用时替换为真实接口）
    modelList.value = [
      {
        id: 1,
        name: '大米模型',
        url: '/test3_result-0.obj',
        description: '这是一个大米的3D模型',
        author: 'niu',
        createdAt: '2025-10-27'
      },
      // 可以添加更多模型
      // {
      //   id: 2,
      //   name: '产品模型',
      //   url: '/product.obj',
      //   description: '产品展示模型',
      //   author: 'designer',
      //   createdAt: '2025-10-26'
      // }
    ]
  } catch (error) {
    console.error('获取模型列表失败:', error)
  }
}

/**
 * 加载指定模型
 */
const loadModelById = async (id: number) => {
  try {
    loading.value = true
    loadingProgress.value = 0
    
    // 从后端获取模型详细信息
    // const response = await fetch(`/api/models/${id}`)
    // const modelData = await response.json()
    
    // 示例：从列表中查找
    const modelData = modelList.value.find(m => m.id === id)
    if (!modelData) {
      console.error('模型不存在')
      return
    }
    
    currentModel.value = modelData
    
    // 移除之前的模型
    if (currentModel.value) {
      modelLoader.removeModel(currentModel.value.name)
    }
    
    // 加载新模型
    modelLoader.loadOBJModel(
      {
        url: modelData.url,
        name: modelData.name,
        labelText: `${modelData.name} - by ${modelData.author}`,
        userData: {
          id: modelData.id,
          description: modelData.description,
          author: modelData.author,
          createdAt: modelData.createdAt
        }
      },
      {
        onProgress: (percent) => {
          loadingProgress.value = Math.round(percent)
        },
        onSuccess: (object) => {
          console.log('模型加载成功', object)
          loading.value = false
        },
        onError: (error) => {
          console.error('模型加载失败', error)
          loading.value = false
        }
      }
    )
  } catch (error) {
    console.error('加载模型失败:', error)
    loading.value = false
  }
}

/**
 * 切换模型
 */
const switchModel = (id: number) => {
  loadModelById(id)
}

/**
 * 处理模型点击
 */
const handleModelClick = (object: THREE.Object3D) => {
  // 查找模型的根节点
  let current = object
  while (current.parent && current.parent.type !== 'Scene') {
    current = current.parent
  }
  
  const modelData = current.userData
  modalTitle.value = modelData.name || '模型详情'
  showModal.value = true
}

/**
 * 关闭弹窗
 */
const closeModal = () => {
  showModal.value = false
}

/**
 * 初始化场景
 */
const initScene = () => {
  // 初始化 Three.js 场景
  threeScene.init()
  
  // 初始化模型加载器
  modelLoader = useModelLoader(threeScene.scene, threeScene.camera())
  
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

onMounted(async () => {
  initScene()
  
  // 获取模型列表
  await fetchModelList()
  
  // 默认加载第一个模型
  if (modelList.value.length > 0) {
    loadModelById(modelList.value[0].id)
  }
})

onUnmounted(() => {
  interaction?.disable()
  threeScene.dispose()
})
</script>

<style scoped>
.model-viewer-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.three-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.three-container canvas {
  display: block;
}

/* 加载状态 */
.loading-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  z-index: 100;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: #00aaff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-overlay p {
  margin-top: 16px;
  font-size: 16px;
}

/* 控制面板 */
.control-panel {
  position: absolute;
  top: 20px;
  left: 20px;
  background: rgba(31, 31, 31, 0.9);
  padding: 16px;
  border-radius: 8px;
  color: #fff;
  max-width: 200px;
  backdrop-filter: blur(10px);
}

.control-panel h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #00aaff;
}

.model-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.model-list button {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  font-size: 14px;
}

.model-list button:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: #00aaff;
}

.model-list button.active {
  background: #00aaff;
  border-color: #00aaff;
}

/* 模型信息 */
.model-info p {
  margin: 8px 0;
  line-height: 1.6;
}

.model-info strong {
  color: #00aaff;
}

/* 文本标签样式 */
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
