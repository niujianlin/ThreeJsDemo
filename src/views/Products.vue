<template>
  <div class="products-page">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="container">
        <div class="logo" @click="goHome">科技公司</div>
        <div class="page-title">产品3D展示</div>
        <button class="btn-back" @click="goHome">返回首页</button>
      </div>
    </header>

    <!-- 3D模型查看器 -->
    <div class="viewer-container">
      <DynamicModelViewer ref="viewerRef" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import DynamicModelViewer from '../components/DynamicModelViewer.vue'

const router = useRouter()
const route = useRoute()
const viewerRef = ref()

const goHome = () => {
  router.push('/')
}

onMounted(() => {
  // 如果URL中有产品ID参数，可以在这里处理
  const productId = route.query.id
  if (productId) {
    console.log('查看产品:', productId)
    // 可以根据productId加载特定模型
  }
})
</script>

<style scoped>
.products-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0a0a0a;
  overflow: hidden;
}

/* 顶部导航栏 */
.header {
  background: rgba(10, 10, 10, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 170, 255, 0.2);
  padding: 1rem 0;
  flex-shrink: 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  color: #00aaff;
  cursor: pointer;
  transition: color 0.3s;
}

.logo:hover {
  color: #0095e0;
}

.page-title {
  font-size: 1.2rem;
  color: #fff;
}

.btn-back {
  background: rgba(0, 170, 255, 0.1);
  color: #00aaff;
  border: 1px solid rgba(0, 170, 255, 0.3);
  padding: 0.5rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.95rem;
}

.btn-back:hover {
  background: rgba(0, 170, 255, 0.2);
  border-color: #00aaff;
  transform: translateY(-2px);
}

/* 3D查看器容器 */
.viewer-container {
  flex: 1;
  position: relative;
  overflow: hidden;
}
</style>
