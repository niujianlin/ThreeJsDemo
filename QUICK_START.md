# 快速上手指南

## 🎯 基础使用

### 1. 显示单个模型

最简单的使用方式，直接使用 `ThreeViewer` 组件：

```vue
<template>
  <ThreeViewer 
    model-url="/your-model.obj"
    model-name="我的模型"
  />
</template>

<script setup lang="ts">
import ThreeViewer from '@/components/ThreeViewer.vue'
</script>
```

### 2. 自定义配置

```vue
<ThreeViewer 
  model-url="/model.obj"
  model-name="产品模型"
  :enable-grid="false"
  :enable-axes="false"
/>
```

## 🔄 从后端加载模型

### 方式一：使用 DynamicModelViewer 组件

```vue
<template>
  <DynamicModelViewer />
</template>

<script setup lang="ts">
import DynamicModelViewer from '@/components/DynamicModelViewer.vue'
</script>
```

然后修改 `DynamicModelViewer.vue` 中的 `fetchModelList` 函数：

```typescript
const fetchModelList = async () => {
  try {
    // 替换为你的实际接口
    const response = await fetch('/api/models')
    modelList.value = await response.json()
  } catch (error) {
    console.error('获取模型列表失败:', error)
  }
}
```

### 方式二：自己组合 Composables

```vue
<template>
  <div ref="containerRef" class="viewer"></div>
  <button @click="loadModelFromAPI">加载模型</button>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useThreeScene } from '@/composables/useThreeScene'
import { useModelLoader } from '@/composables/useModelLoader'

const containerRef = ref<HTMLDivElement | null>(null)

// 初始化场景
const threeScene = useThreeScene(containerRef)
let modelLoader: ReturnType<typeof useModelLoader>

const loadModelFromAPI = async () => {
  // 1. 从后端获取模型数据
  const response = await fetch('/api/model/123')
  const data = await response.json()
  
  // 2. 加载模型
  modelLoader.loadOBJModel({
    url: data.modelUrl,
    name: data.modelName,
    userData: data
  }, {
    onSuccess: (object) => {
      console.log('模型加载成功', object)
    }
  })
}

onMounted(() => {
  threeScene.init()
  modelLoader = useModelLoader(threeScene.scene, threeScene.camera())
})

onUnmounted(() => {
  threeScene.dispose()
})
</script>
```

## 🎨 常见场景

### 场景 1：产品展示页

```vue
<template>
  <div class="product-viewer">
    <ThreeViewer 
      :model-url="product.modelUrl"
      :model-name="product.name"
    />
    <div class="product-info">
      <h2>{{ product.name }}</h2>
      <p>{{ product.description }}</p>
      <p>价格：¥{{ product.price }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ThreeViewer from '@/components/ThreeViewer.vue'

const product = ref({
  name: '',
  description: '',
  price: 0,
  modelUrl: ''
})

onMounted(async () => {
  const id = route.params.id
  const response = await fetch(`/api/products/${id}`)
  product.value = await response.json()
})
</script>
```

### 场景 2：模型对比

```vue
<template>
  <div class="comparison">
    <div class="viewer-container">
      <h3>模型 A</h3>
      <ThreeViewer 
        model-url="/model-a.obj"
        model-name="模型 A"
      />
    </div>
    <div class="viewer-container">
      <h3>模型 B</h3>
      <ThreeViewer 
        model-url="/model-b.obj"
        model-name="模型 B"
      />
    </div>
  </div>
</template>

<style scoped>
.comparison {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  height: 100vh;
}

.viewer-container {
  display: flex;
  flex-direction: column;
}
</style>
```

### 场景 3：模型列表浏览

```vue
<template>
  <div class="gallery">
    <div class="model-grid">
      <div 
        v-for="model in models" 
        :key="model.id"
        class="model-card"
        @click="selectModel(model)"
      >
        <img :src="model.thumbnail" :alt="model.name">
        <h4>{{ model.name }}</h4>
      </div>
    </div>
    <div class="viewer-panel">
      <ThreeViewer 
        v-if="selectedModel"
        :model-url="selectedModel.url"
        :model-name="selectedModel.name"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ThreeViewer from '@/components/ThreeViewer.vue'

const models = ref([])
const selectedModel = ref(null)

const selectModel = (model) => {
  selectedModel.value = model
}

onMounted(async () => {
  const response = await fetch('/api/models')
  models.value = await response.json()
  if (models.value.length > 0) {
    selectedModel.value = models.value[0]
  }
})
</script>
```

## 🔧 API 接口示例

### 后端接口格式建议

#### 1. 获取模型列表
```
GET /api/models
```

响应：
```json
[
  {
    "id": 1,
    "name": "产品模型",
    "url": "/models/product.obj",
    "thumbnail": "/thumbnails/product.jpg",
    "description": "产品描述",
    "author": "作者名",
    "createdAt": "2025-10-27"
  }
]
```

#### 2. 获取单个模型详情
```
GET /api/models/:id
```

响应：
```json
{
  "id": 1,
  "name": "产品模型",
  "url": "/models/product.obj",
  "description": "详细描述",
  "author": "作者名",
  "createdAt": "2025-10-27",
  "tags": ["产品", "展示"],
  "metadata": {
    "triangles": 50000,
    "vertices": 25000,
    "fileSize": "2.5MB"
  }
}
```

## 💡 进阶使用

### 添加自定义交互

```typescript
import { useModelInteraction } from '@/composables/useModelInteraction'

const interaction = useModelInteraction(
  containerRef,
  scene,
  camera,
  renderer
)

interaction.setCallbacks({
  onClick: (object, event) => {
    // 点击模型时的处理
    console.log('点击了', object)
  },
  onHover: (object, event) => {
    // 悬停在模型上时的处理
    if (object) {
      // 显示高亮
    } else {
      // 移除高亮
    }
  }
})

interaction.enable()
```

### 动态切换模型

```typescript
const switchModel = async (modelId: number) => {
  // 1. 移除当前模型
  modelLoader.removeModel('currentModel')
  
  // 2. 获取新模型数据
  const data = await fetch(`/api/models/${modelId}`).then(r => r.json())
  
  // 3. 加载新模型
  modelLoader.loadOBJModel({
    url: data.url,
    name: 'currentModel',
    labelText: data.name
  })
}
```

### 自定义场景设置

```typescript
const threeScene = useThreeScene(containerRef, {
  backgroundColor: 0x222222,  // 深灰色背景
  enableGrid: false,          // 不显示网格
  enableAxes: false,          // 不显示坐标轴
  cameraFov: 60,             // 相机视野角度
  cameraNear: 0.1,           // 近裁剪面
  cameraFar: 2000            // 远裁剪面
})
```

## 🚨 常见问题

### 1. 模型不显示？
检查：
- 模型文件路径是否正确
- 模型文件是否在 `public` 目录下
- 浏览器控制台是否有错误

### 2. 模型太大或太小？
模型加载器会自动调整相机位置，但如果仍然不合适，可以手动调整：
```typescript
threeScene.camera().position.set(10, 10, 10)
```

### 3. 如何添加自定义材质？
在 `loadOBJModel` 的配置中：
```typescript
modelLoader.loadOBJModel({
  url: '/model.obj',
  name: '模型',
  color: 0xff0000,      // 红色
  shininess: 50,        // 光泽度
  specular: 0xffffff    // 高光颜色
})
```

### 4. 如何监听加载进度？
```typescript
modelLoader.loadOBJModel(
  { url: '/model.obj', name: '模型' },
  {
    onProgress: (percent) => {
      console.log(`加载进度: ${percent}%`)
      // 更新进度条
    }
  }
)
```

## 📚 更多文档

- [完整模块文档](./README_MODULES.md)
- [重构总结](./REFACTORING_SUMMARY.md)
- [项目 README](./README.md)

## 🎉 开始使用

现在你可以：
1. 直接使用 `ThreeViewer` 组件显示模型
2. 使用 `DynamicModelViewer` 从后端加载模型
3. 组合 composables 创建自定义功能

祝你使用愉快！🚀
