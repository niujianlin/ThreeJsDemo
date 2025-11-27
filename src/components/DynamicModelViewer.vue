<template>
  <div class="model-viewer-container">
    <!-- 3D 视图区域 -->
    <div class="viewer-wrapper">
      <div ref="containerRef" class="three-container"></div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-overlay">
        <div class="loading-spinner"></div>
        <p>加载中... {{ loadingProgress }}%</p>
      </div>
    </div>
    
    <!-- 底部模型选择栏 -->
    <div class="model-selector">
      <div class="selector-header">
        <h3>选择模型</h3>
        <span class="model-count">共 {{ modelList.length }} 个模型</span>
      </div>
      <div class="model-list">
        <div
          v-for="model in modelList"
          :key="model.id"
          :class="['model-card', { active: currentModel?.id === model.id }]"
          @click="switchModel(model.id)"
        >
          <div class="model-thumbnail">
            <div class="thumbnail-placeholder">{{ model.name.charAt(0) }}</div>
          </div>
          <div class="model-info-card">
            <h4>{{ model.name }}</h4>
            <p>{{ model.author }}</p>
          </div>
        </div>
      </div>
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
      {
        id: 2,
        name: '产品A',
        url: '/接触网一楼_result-0.obj', // 暂时使用同一个模型
        description: '产品A的3D展示模型',
        author: 'designer',
        createdAt: '2025-10-26'
      },
      {
        id: 3,
        name: '产品B',
        url: '/test3_result-0.obj',
        description: '产品B的3D展示模型',
        author: 'designer',
        createdAt: '2025-10-25'
      },
      {
        id: 4,
        name: '样品C',
        url: '/未命名.glb',
        description: '样品C的3D模型',
        author: 'creator',
        createdAt: '2025-10-24'
      },
      {
        id: 5,
        name: '模型D',
        url: '/test3_result-0.obj',
        description: '模型D展示',
        author: 'artist',
        createdAt: '2025-10-23'
      }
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
    
    // 先保存旧模型名称，然后移除
    const oldModelName = currentModel.value?.name
    if (oldModelName) {
      modelLoader.removeModel(oldModelName)
    }
    
    // 更新当前模型
    currentModel.value = modelData
    
    // 根据文件扩展名选择加载器
    const fileExt = modelData.url.toLowerCase().split('.').pop()
    const isGLTF = fileExt === 'glb' || fileExt === 'gltf'
    
    console.log('文件类型:', fileExt, '使用', isGLTF ? 'GLTF' : 'OBJ', '加载器')
    
    // 加载新模型
    const loadMethod = isGLTF ? (modelLoader as any).loadGLTFModel : modelLoader.loadOBJModel
    loadMethod(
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
        onProgress: (percent: number) => {
          loadingProgress.value = Math.round(percent)
        },
        onSuccess: (object: THREE.Group) => {
          console.log('模型加载成功', object)
          loading.value = false
        },
        onError: (error: any) => {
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
  display: flex;
  flex-direction: column;
  background: #0a0a0a;
}

/* 3D 视图区域 */
.viewer-wrapper {
  flex: 1;
  position: relative;
  min-height: 0;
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

/* 底部模型选择器 */
.model-selector {
  background: linear-gradient(to top, #1a1a1a, #0f0f0f);
  border-top: 1px solid rgba(0, 170, 255, 0.2);
  padding: 16px 24px;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.5);
}

.selector-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 0 4px;
}

.selector-header h3 {
  margin: 0;
  font-size: 16px;
  color: #00aaff;
  font-weight: 600;
}

.model-count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.model-list {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 8px 4px;
  scroll-behavior: smooth;
}

.model-list::-webkit-scrollbar {
  height: 6px;
}

.model-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
}

.model-list::-webkit-scrollbar-thumb {
  background: rgba(0, 170, 255, 0.3);
  border-radius: 3px;
}

.model-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 170, 255, 0.5);
}

.model-card {
  flex-shrink: 0;
  width: 140px;
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.model-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(0, 170, 255, 0.5);
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 170, 255, 0.2);
}

.model-card.active {
  background: rgba(0, 170, 255, 0.15);
  border-color: #00aaff;
  box-shadow: 0 0 20px rgba(0, 170, 255, 0.3);
}

.model-thumbnail {
  width: 100%;
  aspect-ratio: 1;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 6px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.thumbnail-placeholder {
  font-size: 32px;
  font-weight: bold;
  color: rgba(0, 170, 255, 0.5);
  user-select: none;
}

.model-card.active .thumbnail-placeholder {
  color: #00aaff;
}

.model-info-card {
  text-align: center;
}

.model-info-card h4 {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #fff;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.model-info-card p {
  margin: 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
