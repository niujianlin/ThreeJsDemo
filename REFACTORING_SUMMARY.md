# Three.js 项目重构总结

## 📊 重构概览

### 重构前
- **单文件代码行数**: 311 行
- **职责混杂**: 场景管理、模型加载、交互逻辑、UI 全部在一个文件
- **难以复用**: 功能耦合严重，无法独立使用
- **难以测试**: 所有逻辑混在一起
- **难以扩展**: 添加新功能需要修改大量代码

### 重构后
- **ThreeViewer.vue**: 156 行（减少 50%）
- **代码模块化**: 拆分成 6 个独立文件
- **职责清晰**: 每个模块负责单一功能
- **易于复用**: 各模块可独立使用
- **易于测试**: 每个模块可单独测试
- **易于扩展**: 添加新功能只需修改对应模块

## 📁 新增文件结构

```
src/
├── components/
│   ├── ThreeViewer.vue              # 主视图组件（156行，重构）✅
│   ├── ModelDetailModal.vue         # 详情弹窗组件（134行，新增）✅
│   └── DynamicModelViewer.vue       # 动态模型查看器示例（366行，新增）✅
├── composables/
│   ├── useThreeScene.ts             # 场景管理（155行，新增）✅
│   ├── useModelLoader.ts            # 模型加载（159行，新增）✅
│   └── useModelInteraction.ts       # 交互管理（102行，新增）✅
└── README_MODULES.md                # 使用文档（334行，新增）✅
```

## 🎯 模块职责划分

### 1. useThreeScene.ts - 场景管理
**职责：**
- ✅ 创建和管理 Three.js 场景
- ✅ 初始化相机和渲染器
- ✅ 添加光源
- ✅ 添加辅助对象（网格、坐标轴）
- ✅ 处理窗口大小变化
- ✅ 动画循环管理
- ✅ 资源清理

**接口：**
```typescript
interface ThreeSceneOptions {
  backgroundColor?: number
  enableGrid?: boolean
  enableAxes?: boolean
  cameraFov?: number
  cameraNear?: number
  cameraFar?: number
}

function useThreeScene(
  containerRef: Ref<HTMLDivElement | null>,
  options?: ThreeSceneOptions
): {
  scene: THREE.Scene
  camera: () => THREE.PerspectiveCamera
  renderer: () => THREE.WebGLRenderer
  controls: () => OrbitControls
  init: () => void
  dispose: () => void
}
```

### 2. useModelLoader.ts - 模型加载
**职责：**
- ✅ OBJ 模型加载
- ✅ 材质应用和配置
- ✅ 模型居中处理
- ✅ 相机自适应调整
- ✅ 文本标签创建
- ✅ 模型移除和资源清理
- ✅ 加载进度回调

**接口：**
```typescript
interface ModelConfig {
  url: string
  name?: string
  color?: number
  shininess?: number
  specular?: number
  labelText?: string
  labelPosition?: { x: number; y: number; z: number }
  userData?: Record<string, any>
}

interface LoadCallbacks {
  onProgress?: (percent: number) => void
  onSuccess?: (object: THREE.Group) => void
  onError?: (error: any) => void
}

function useModelLoader(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
): {
  loadOBJModel: (config: ModelConfig, callbacks?: LoadCallbacks) => void
  createLabel: (text: string) => CSS2DObject
  removeModel: (modelName: string) => void
}
```

### 3. useModelInteraction.ts - 交互管理
**职责：**
- ✅ 射线拾取
- ✅ 点击事件处理
- ✅ 鼠标悬停检测
- ✅ 自定义交互回调
- ✅ 事件监听管理

**接口：**
```typescript
interface InteractionCallbacks {
  onClick?: (object: THREE.Object3D, event: MouseEvent) => void
  onHover?: (object: THREE.Object3D | null, event: MouseEvent) => void
}

function useModelInteraction(
  containerRef: Ref<HTMLDivElement | null>,
  scene: THREE.Scene,
  camera: () => THREE.PerspectiveCamera,
  renderer: () => THREE.WebGLRenderer
): {
  hoveredObject: Ref<THREE.Object3D | null>
  setCallbacks: (callbacks: InteractionCallbacks) => void
  enable: () => void
  disable: () => void
  getIntersectedObject: (event: MouseEvent) => THREE.Object3D | null
}
```

### 4. ModelDetailModal.vue - 详情弹窗
**职责：**
- ✅ 显示模型详情
- ✅ 支持自定义内容插槽
- ✅ 过渡动画
- ✅ 响应式设计

**接口：**
```typescript
interface Props {
  show: boolean
  title?: string
  content?: string
}

interface Emits {
  (e: 'close'): void
}
```

### 5. ThreeViewer.vue - 主视图组件
**职责：**
- ✅ 组合各个 composable
- ✅ 管理组件状态
- ✅ 处理用户交互
- ✅ 支持 Props 配置

**接口：**
```typescript
interface Props {
  modelUrl?: string
  modelName?: string
  enableGrid?: boolean
  enableAxes?: boolean
}
```

### 6. DynamicModelViewer.vue - 动态模型查看器
**职责：**
- ✅ 从后端接口加载模型列表
- ✅ 动态切换模型
- ✅ 显示加载进度
- ✅ 模型列表管理
- ✅ 完整的用户界面

## 🚀 使用场景

### 场景 1：简单模型展示
使用 `ThreeViewer.vue` 即可：
```vue
<ThreeViewer 
  model-url="/model.obj" 
  model-name="产品模型"
/>
```

### 场景 2：从后端加载模型
使用 `DynamicModelViewer.vue` 或自定义组件：
```vue
<script setup lang="ts">
import { useThreeScene } from '@/composables/useThreeScene'
import { useModelLoader } from '@/composables/useModelLoader'

const fetchAndLoadModel = async (id: number) => {
  const data = await fetch(`/api/models/${id}`).then(r => r.json())
  modelLoader.loadOBJModel({ url: data.url, name: data.name })
}
</script>
```

### 场景 3：自定义交互
```typescript
interaction.setCallbacks({
  onClick: (object) => {
    // 自定义点击处理
    console.log('点击了', object)
  },
  onHover: (object) => {
    // 自定义悬停处理
    if (object) {
      // 高亮显示
    }
  }
})
```

## 📈 重构收益

### 1. 代码质量提升
- ✅ 代码行数减少 50%
- ✅ 圈复杂度降低
- ✅ 可读性大幅提升
- ✅ 维护成本降低

### 2. 可复用性
- ✅ 每个 composable 可独立使用
- ✅ 组件可在不同项目中复用
- ✅ 减少重复代码

### 3. 可测试性
- ✅ 每个模块可单独测试
- ✅ 易于编写单元测试
- ✅ Mock 依赖更简单

### 4. 可扩展性
- ✅ 添加新模型格式（GLTF、FBX）只需扩展 `useModelLoader`
- ✅ 添加新交互功能只需扩展 `useModelInteraction`
- ✅ 添加新效果只需扩展 `useThreeScene`

### 5. 类型安全
- ✅ 完整的 TypeScript 类型定义
- ✅ 编译时错误检测
- ✅ 更好的 IDE 智能提示

## 🔄 后续扩展建议

### 1. 添加更多模型格式支持
在 `useModelLoader.ts` 中添加：
- `loadGLTFModel()` - 支持 GLTF/GLB 格式
- `loadFBXModel()` - 支持 FBX 格式
- `loadSTLModel()` - 支持 STL 格式

### 2. 添加更多交互功能
在 `useModelInteraction.ts` 中添加：
- `enableDrag()` - 支持拖拽模型
- `enableMeasure()` - 支持测量功能
- `enableAnnotation()` - 支持添加注释

### 3. 添加后处理效果
创建 `usePostProcessing.ts`：
- 添加抗锯齿
- 添加辉光效果
- 添加景深效果

### 4. 添加动画支持
创建 `useAnimation.ts`：
- 模型动画播放
- 相机路径动画
- 过渡动画

### 5. 添加性能优化
创建 `usePerformance.ts`：
- LOD（细节层次）管理
- 实例化渲染
- 八叉树优化

## 📝 使用示例

详细使用示例请查看：
- `README_MODULES.md` - 完整使用文档
- `DynamicModelViewer.vue` - 动态加载示例
- `ThreeViewer.vue` - 基础使用示例

## ✅ 总结

通过这次重构，我们将一个 300+ 行的庞大组件拆分成了多个职责清晰、易于维护的模块。现在：

1. **ThreeViewer.vue** 只负责组合各个模块
2. **useThreeScene** 专注于场景管理
3. **useModelLoader** 专注于模型加载
4. **useModelInteraction** 专注于交互处理
5. **ModelDetailModal** 提供可复用的弹窗组件

这种架构使得代码更易于理解、测试和扩展，为后续从后端接口加载模型、支持更多模型格式、添加更多交互功能等需求打下了坚实的基础。
