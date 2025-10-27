# Three.js 模块化使用指南

## 📁 项目结构

```
src/
├── components/
│   ├── ThreeViewer.vue          # 主视图组件（已重构）
│   └── ModelDetailModal.vue     # 模型详情弹窗组件
├── composables/
│   ├── useThreeScene.ts         # 场景管理 Hook
│   ├── useModelLoader.ts        # 模型加载 Hook
│   └── useModelInteraction.ts   # 交互管理 Hook
```

## 🎯 模块说明

### 1. useThreeScene - 场景管理

负责 Three.js 基础环境的初始化和管理。

**功能：**
- 创建场景、相机、渲染器
- 添加光源
- 添加辅助对象（网格、坐标轴）
- 处理窗口大小变化
- 动画循环管理

**使用示例：**
```typescript
import { useThreeScene } from '@/composables/useThreeScene'

const containerRef = ref<HTMLDivElement | null>(null)

const threeScene = useThreeScene(containerRef, {
  backgroundColor: 0x1a1a1a,
  enableGrid: true,
  enableAxes: true,
  cameraFov: 75
})

onMounted(() => {
  threeScene.init()
})

onUnmounted(() => {
  threeScene.dispose()
})
```

### 2. useModelLoader - 模型加载

负责各种格式模型的加载、材质设置、标签添加。

**功能：**
- OBJ 模型加载
- 自动材质应用
- 模型居中处理
- 相机自适应调整
- 文本标签创建
- 模型移除和资源清理

**使用示例：**
```typescript
import { useModelLoader } from '@/composables/useModelLoader'

const modelLoader = useModelLoader(scene, camera)

// 加载模型
modelLoader.loadOBJModel(
  {
    url: '/model.obj',
    name: '产品模型',
    color: 0x00aaff,
    labelText: '产品名称',
    userData: { id: 1, price: 999 }
  },
  {
    onProgress: (percent) => console.log(`加载进度: ${percent}%`),
    onSuccess: (object) => console.log('加载成功', object),
    onError: (error) => console.error('加载失败', error)
  }
)

// 移除模型
modelLoader.removeModel('产品模型')
```

### 3. useModelInteraction - 交互管理

负责鼠标点击、悬停等交互功能。

**功能：**
- 射线拾取
- 点击检测
- 悬停检测
- 自定义交互回调

**使用示例：**
```typescript
import { useModelInteraction } from '@/composables/useModelInteraction'

const interaction = useModelInteraction(
  containerRef,
  scene,
  camera,
  renderer
)

// 设置回调
interaction.setCallbacks({
  onClick: (object, event) => {
    console.log('点击了', object)
  },
  onHover: (object, event) => {
    console.log('悬停在', object)
  }
})

// 启用交互
interaction.enable()

// 禁用交互
interaction.disable()
```

### 4. ModelDetailModal - 详情弹窗组件

可复用的模型详情弹窗。

**使用示例：**
```vue
<ModelDetailModal
  :show="showModal"
  title="模型详情"
  content="模型描述信息"
  @close="showModal = false"
>
  <!-- 自定义内容插槽 -->
  <div>
    <p>自定义内容</p>
  </div>
</ModelDetailModal>
```

## 🚀 完整使用示例

### 场景 1：基础模型展示

```vue
<template>
  <div ref="containerRef" class="viewer"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useThreeScene } from '@/composables/useThreeScene'
import { useModelLoader } from '@/composables/useModelLoader'

const containerRef = ref<HTMLDivElement | null>(null)

const threeScene = useThreeScene(containerRef)
let modelLoader: ReturnType<typeof useModelLoader>

onMounted(() => {
  threeScene.init()
  modelLoader = useModelLoader(threeScene.scene, threeScene.camera())
  
  modelLoader.loadOBJModel({
    url: '/model.obj',
    name: '我的模型'
  })
})

onUnmounted(() => {
  threeScene.dispose()
})
</script>
```

### 场景 2：从后端接口加载模型

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useThreeScene } from '@/composables/useThreeScene'
import { useModelLoader } from '@/composables/useModelLoader'

interface ModelData {
  id: number
  name: string
  url: string
  description: string
}

const containerRef = ref<HTMLDivElement | null>(null)
const modelData = ref<ModelData | null>(null)

const threeScene = useThreeScene(containerRef)
let modelLoader: ReturnType<typeof useModelLoader>

const fetchModelData = async () => {
  // 请求后端接口获取模型数据
  const response = await fetch('/api/models/1')
  modelData.value = await response.json()
  
  // 加载模型
  if (modelData.value) {
    modelLoader.loadOBJModel({
      url: modelData.value.url,
      name: modelData.value.name,
      labelText: modelData.value.name,
      userData: modelData.value
    })
  }
}

onMounted(() => {
  threeScene.init()
  modelLoader = useModelLoader(threeScene.scene, threeScene.camera())
  fetchModelData()
})
</script>
```

### 场景 3：动态切换多个模型

```vue
<script setup lang="ts">
const currentModelId = ref(1)

const loadModel = (modelId: number) => {
  // 移除当前模型
  if (currentModelId.value) {
    modelLoader.removeModel(`model-${currentModelId.value}`)
  }
  
  // 加载新模型
  modelLoader.loadOBJModel({
    url: `/models/${modelId}.obj`,
    name: `model-${modelId}`,
    labelText: `模型 ${modelId}`
  })
  
  currentModelId.value = modelId
}

const switchModel = (id: number) => {
  loadModel(id)
}
</script>

<template>
  <div>
    <div ref="containerRef" class="viewer"></div>
    <div class="controls">
      <button @click="switchModel(1)">模型 1</button>
      <button @click="switchModel(2)">模型 2</button>
      <button @click="switchModel(3)">模型 3</button>
    </div>
  </div>
</template>
```

## 📝 扩展建议

### 添加新的模型格式支持

在 `useModelLoader.ts` 中添加新的加载函数：

```typescript
export function useModelLoader(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {

  const loadGLTFModel = (config: ModelConfig, callbacks?: LoadCallbacks) => {
    const loader = new GLTFLoader()
    // 实现 GLTF 加载逻辑
  }

  const loadFBXModel = (config: ModelConfig, callbacks?: LoadCallbacks) => {
    const loader = new FBXLoader()
    // 实现 FBX 加载逻辑
  }

  return {
    loadOBJModel,
    loadGLTFModel,
    loadFBXModel,
    // ...
  }
}
```

### 添加更多交互功能

在 `useModelInteraction.ts` 中扩展：

```typescript
const handleDoubleClick = (event: MouseEvent) => {
  // 双击逻辑
}

const handleRightClick = (event: MouseEvent) => {
  // 右键菜单逻辑
}
```

## 🎨 优势

1. **代码复用**：各个功能模块独立，易于在不同项目中复用
2. **易于维护**：职责清晰，修改某个功能不影响其他模块
3. **扩展性强**：可轻松添加新功能或新模型格式支持
4. **类型安全**：完整的 TypeScript 类型支持
5. **灵活配置**：通过配置对象自定义各种参数

## 🔧 配置选项

### ThreeSceneOptions
- `backgroundColor`: 场景背景色
- `enableGrid`: 是否显示网格
- `enableAxes`: 是否显示坐标轴
- `cameraFov`: 相机视野角度
- `cameraNear`: 相机近裁剪面
- `cameraFar`: 相机远裁剪面

### ModelConfig
- `url`: 模型文件路径
- `name`: 模型名称
- `color`: 材质颜色
- `shininess`: 光泽度
- `specular`: 高光颜色
- `labelText`: 标签文本
- `labelPosition`: 标签位置
- `userData`: 自定义数据
