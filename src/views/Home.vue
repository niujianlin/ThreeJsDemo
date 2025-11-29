<template>
  <div class="home-page">
    <!-- 导航栏 -->
    <header class="header">
      <div class="container">
        <div class="logo">云梯科技</div>
        <nav class="nav">
          <a href="#about" class="nav-link">公司介绍</a>
          <a href="#products" class="nav-link">产品介绍</a>
          <a href="#contact" class="nav-link">联系我们</a>
        </nav>
      </div>
    </header>

    <!-- 首页横幅 -->
    <section class="hero">
      <div class="container">
        <h1 class="hero-title">欢迎来到云梯科技</h1>
        <p class="hero-subtitle">创新科技，引领未来</p>
        <button class="btn-primary" @click="scrollToProducts">查看产品</button>
      </div>
    </section>

    <!-- 公司介绍 -->
    <section id="about" class="section about">
      <div class="container">
        <h2 class="section-title">公司介绍</h2>
        <div class="about-content">
          <div class="about-text">
            <p>
              云梯科技是一家专注于3D可视化和数字孪生技术的创新型科技公司。
              致力于为客户提供最先进的3D展示解决方案，帮助企业实现产品的数字化转型。
            </p>
            <p>
              公司拥有一支经验丰富的技术团队，掌握Three.js、WebGL等前沿技术，
              能够为客户量身定制各类3D展示应用
              公司业务范围：3d相关、软件开发            </p>
            <div class="features">
              <div class="feature-item">
                <div class="feature-icon">🎯</div>
                <h3>专业团队</h3>
                <p>资深技术专家</p>
              </div>
              <div class="feature-item">
                <div class="feature-icon">🚀</div>
                <h3>创新技术</h3>
                <p>前沿3D技术</p>
              </div>
              <div class="feature-item">
                <div class="feature-icon">💎</div>
                <h3>优质服务</h3>
                <p>客户至上理念</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 产品介绍 -->
    <section id="products" class="section products">
      <div class="container">
        <h2 class="section-title">产品介绍</h2>
        <p class="section-desc">点击产品卡片查看3D模型展示</p>
        <div class="product-grid">
          <div 
            v-for="product in productList" 
            :key="product.id"
            class="product-card"
            @click="goToProductDetail(product.id)"
          >
            <div class="product-image">
              <img :src="product.thumbnail" :alt="product.name" class="thumbnail-img" />
            </div>
            <div class="product-info">
              <h3>{{ product.name }}</h3>
              <p>{{ product.description }}</p>
              <span class="product-tag">3D可视化</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 服务对象 -->
    <section class="section clients">
      <div class="container">
        <h3 class="clients-title">服务对象</h3>
        <div class="clients-logos">
          <div class="client-logo" v-for="client in clients" :key="client.name">
            <img :src="client.logo" :alt="client.name" />
          </div>
        </div>
      </div>
    </section>

    <!-- 联系我们 -->
    <section id="contact" class="section contact">
      <div class="container">
        <div class="contact-content">
          <div class="contact-info">
            <div class="contact-item">
              <div class="contact-icon">📍</div>
              <div>
                <p>上海临港科技创业中心（临港新片区核心创业园区）邮编：200135</p>
              </div>
            </div>
            <div class="contact-item">
              <div class="contact-icon">✉️</div>
              <div>
                <p>tech-support@yunti.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <p>&copy; 云梯科技. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const productList = ref([
  {
    id: 1,
    name: '大米模型',
    description: '高精度3D大米产品展示',
    thumbnail: '/images/model1.png'
  },
  {
    id: 2,
    name: '产品A',
    description: '工业级3D产品可视化方案',
    thumbnail: '/images/model2.png'
  },
  {
    id: 3,
    name: '产品B',
    description: '智能设备3D交互展示',
    thumbnail: '/images/model3.png'
  },
  {
    id: 4,
    name: '样品C',
    description: '定制化3D模型解决方案',
    thumbnail: '/images/model1.png'
  },
  {
    id: 5,
    name: '模型D',
    description: '数字孪生展示平台',
    thumbnail: '/images/model2.png'
  }
])

// 服务对象列表
const clients = ref([
  { name: '河北工程大学', logo: '/images/clients/logo_hebeu_blank.png' },
  { name: '合作院校', logo: '/images/clients/uni_logo.png' },
  { name: '合作企业1', logo: '/images/clients/logo.png' },
  { name: '合作企业2', logo: '/images/clients/Vector_3840x.png' }
])

const scrollToProducts = () => {
  const element = document.getElementById('products')
  element?.scrollIntoView({ behavior: 'smooth' })
}

const goToProductDetail = (productId: number) => {
  router.push({ name: 'products', query: { id: productId } })
}
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: #0a0a0a;
  color: #fff;
}

/* 导航栏 */
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(10, 10, 10, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 170, 255, 0.2);
  z-index: 1000;
  padding: 1rem 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.header .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  color: #00aaff;
}

.nav {
  display: flex;
  gap: 2rem;
}

.nav-link {
  color: #fff;
  text-decoration: none;
  transition: color 0.3s;
  font-size: 1rem;
}

.nav-link:hover {
  color: #00aaff;
}

/* 首页横幅 */
.hero {
  padding: 10rem 0 6rem;
  text-align: center;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%);
}

.hero-title {
  font-size: 3rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #00aaff, #00ff88);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 2rem;
}

.btn-primary {
  background: #00aaff;
  color: #fff;
  border: none;
  padding: 1rem 2rem;
  font-size: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary:hover {
  background: #0095e0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 170, 255, 0.4);
}

/* 通用区块样式 */
.section {
  padding: 5rem 0;
}

.section-title {
  font-size: 2.5rem;
  text-align: center;
  margin-bottom: 1rem;
  color: #00aaff;
}

.section-desc {
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 3rem;
}

/* 公司介绍 */
.about {
  background: #0f0f0f;
}

.about-text {
  max-width: 900px;
  margin: 0 auto;
}

.about-text p {
  font-size: 1.1rem;
  line-height: 1.8;
  margin-bottom: 1.5rem;
  color: rgba(255, 255, 255, 0.8);
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

.feature-item {
  text-align: center;
  padding: 2rem;
  background: rgba(0, 170, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(0, 170, 255, 0.2);
  transition: all 0.3s;
}

.feature-item:hover {
  transform: translateY(-5px);
  background: rgba(0, 170, 255, 0.1);
  border-color: #00aaff;
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.feature-item h3 {
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
  color: #00aaff;
}

.feature-item p {
  color: rgba(255, 255, 255, 0.6);
}

/* 产品介绍 */
.products {
  background: #0a0a0a;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
}

.product-card {
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
}

.product-card:hover {
  transform: translateY(-8px);
  border-color: #00aaff;
  box-shadow: 0 8px 24px rgba(0, 170, 255, 0.3);
}

.product-image {
  width: 100%;
  aspect-ratio: 1;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.thumbnail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.product-card:hover .thumbnail-img {
  transform: scale(1.1);
}

.product-info {
  padding: 1.5rem;
}

.product-info h3 {
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
  color: #fff;
}

.product-info p {
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 1rem;
  font-size: 0.95rem;
}

.product-tag {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: rgba(0, 170, 255, 0.2);
  color: #00aaff;
  border-radius: 4px;
  font-size: 0.85rem;
}

/* 联系我们 */
.contact {
  background: #0a0a0a;
  padding: 2rem 0;
}

.contact-content {
  max-width: 100%;
}

.contact-info {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 3rem;
  flex-wrap: wrap;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0;
  background: transparent;
  border-radius: 0;
  border: none;
}

.contact-icon {
  font-size: 1rem;
  opacity: 0.5;
}

.contact-item p {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.85rem;
  margin: 0;
}

/* 服务对象 */
.clients {
  background: #0f0f0f;
  padding: 3rem 0;
}

.clients-title {
  text-align: center;
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 2rem;
  font-weight: normal;
}

.clients-logos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 2rem;
  align-items: center;
  justify-items: center;
  max-width: 900px;
  margin: 0 auto;
}

.client-logo {
  width: 120px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  transition: all 0.3s;
}

.client-logo:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-3px);
}

.client-logo img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  opacity: 0.6;
  filter: grayscale(100%);
  transition: all 0.3s;
}

.client-logo:hover img {
  opacity: 0.9;
  filter: grayscale(0%);
}

/* 页脚 */
.footer {
  background: #050505;
  padding: 2rem 0;
  text-align: center;
  border-top: 1px solid rgba(0, 170, 255, 0.2);
}

.footer p {
  color: rgba(255, 255, 255, 0.5);
}
</style>
