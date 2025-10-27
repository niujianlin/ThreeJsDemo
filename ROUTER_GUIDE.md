# 路由导航使用指南

## 🎯 项目结构

现在项目已经配置了 Vue Router，包含两个主要页面：

### 📄 页面结构

```
/ (首页)
├── 公司介绍
├── 产品介绍 → 点击产品卡片 → /products (3D展示页)
└── 联系我们

/products (产品3D展示页)
└── 3D模型查看器 + 返回首页按钮
```

## 🗂️ 文件说明

### 路由配置
- [`src/router/index.ts`](src/router/index.ts) - Vue Router 配置

### 页面组件
- [`src/views/Home.vue`](src/views/Home.vue) - 公司主页
- [`src/views/Products.vue`](src/views/Products.vue) - 产品3D展示页

### 核心组件
- [`src/components/DynamicModelViewer.vue`](src/components/DynamicModelViewer.vue) - 3D模型查看器

## 🎨 首页功能

### 1. 导航栏
- 固定顶部导航
- 点击导航链接平滑滚动到对应区块
- 包含：公司介绍、产品介绍、联系我们

### 2. 首页横幅 (Hero Section)
- 公司标语展示
- "查看产品" 按钮，点击滚动到产品区块

### 3. 公司介绍
- 公司简介文本
- 三大特色展示：
  - 🎯 专业团队
  - 🚀 创新技术
  - 💎 优质服务

### 4. 产品介绍
- 产品卡片网格布局
- 5个产品示例
- **点击任意产品卡片 → 跳转到 3D 展示页**

### 5. 联系我们
- 📍 公司地址
- 📞 联系电话
- ✉️ 电子邮箱

### 6. 页脚
- 版权信息

## 🎮 产品3D展示页

### 功能特性

1. **顶部导航栏**
   - 公司 Logo（点击返回首页）
   - 页面标题
   - "返回首页" 按钮

2. **3D模型查看器**
   - 占据剩余全部空间
   - 支持模型旋转、缩放
   - 底部模型选择栏
   - 点击模型查看详情

## 🚀 使用流程

### 用户访问流程

```
1. 访问首页 (/)
   ↓
2. 浏览公司介绍、产品介绍、联系方式
   ↓
3. 点击产品卡片
   ↓
4. 进入 3D 展示页 (/products)
   ↓
5. 查看 3D 模型，底部切换不同产品
   ↓
6. 点击 "返回首页" 回到首页
```

### 开发流程

#### 启动项目
```bash
npm run dev
```

#### 访问路由
- 首页: `http://localhost:3000/`
- 产品页: `http://localhost:3000/products`

## 🔧 自定义配置

### 修改产品列表

在 [`src/views/Home.vue`](src/views/Home.vue) 中修改：

```typescript
const productList = ref([
  {
    id: 1,
    name: '你的产品名',
    description: '产品描述'
  },
  // 添加更多产品...
])
```

### 修改公司信息

在 [`src/views/Home.vue`](src/views/Home.vue) 中修改：
- Logo: 搜索 `科技公司`
- 公司介绍文本
- 联系方式（地址、电话、邮箱）

### 连接后端接口

在 [`src/components/DynamicModelViewer.vue`](src/components/DynamicModelViewer.vue) 的 `fetchModelList` 函数中：

```typescript
const fetchModelList = async () => {
  const response = await fetch('/api/models')
  modelList.value = await response.json()
}
```

### 根据产品ID加载模型

在 [`src/views/Products.vue`](src/views/Products.vue) 中：

```typescript
onMounted(() => {
  const productId = route.query.id
  if (productId) {
    // 根据 productId 加载对应模型
    // 例如：viewerRef.value.loadModelById(productId)
  }
})
```

## 🎨 样式定制

### 主题色
项目使用蓝色主题 `#00aaff`，可以全局搜索替换：

```css
/* 主色调 */
#00aaff → 你的颜色

/* 渐变色 */
linear-gradient(135deg, #00aaff, #00ff88)
```

### 布局调整
所有页面都使用响应式布局，可以在各组件的 `<style>` 中修改。

## 📱 响应式设计

项目已实现响应式设计：
- 导航栏自适应
- 产品网格自动调整列数
- 移动端友好的触摸交互

## 🔗 路由导航方法

### 在模板中
```vue
<router-link to="/">首页</router-link>
<router-link to="/products">产品</router-link>
```

### 在脚本中
```typescript
import { useRouter } from 'vue-router'

const router = useRouter()

// 跳转到首页
router.push('/')

// 跳转到产品页（带参数）
router.push({ 
  name: 'products', 
  query: { id: 1 } 
})

// 返回上一页
router.back()
```

## 🎯 下一步优化建议

1. **添加过渡动画**
   - 页面切换动画
   - 元素进入动画

2. **SEO优化**
   - 添加 meta 标签
   - 优化页面标题

3. **性能优化**
   - 路由懒加载
   - 图片懒加载

4. **功能扩展**
   - 添加搜索功能
   - 添加产品分类
   - 添加在线咨询

## 📚 相关文档

- [Vue Router 官方文档](https://router.vuejs.org/)
- [Three.js 文档](https://threejs.org/docs/)
- [项目模块化文档](./README_MODULES.md)
- [快速上手指南](./QUICK_START.md)

## 🎉 现在可以使用了！

运行 `npm run dev`，访问 `http://localhost:3000/` 查看效果！
