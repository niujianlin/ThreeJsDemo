/**
 * 模型配置数据
 * 统一管理所有模型信息，确保首页和模型页面数据一致
 */

export interface ModelConfig {
  id: number
  name: string
  description: string
  thumbnail: string
  url: string
  author: string
  createdAt: string
}

/**
 * 模型列表配置
 */
export const modelList: ModelConfig[] = [
  {
    id: 1,
    name: '产品1',
    description: '高精度3D大米产品展示',
    thumbnail: '/images/model1.png',
    url: '/models/test3_result-0.obj',
    author: 'niu',
    createdAt: '2025-10-27'
  },
  {
    id: 2,
    name: '产品2',
    description: '工业级3D产品可视化方案',
    thumbnail: '/images/model2.png',
    url: '/models/接触网一楼_result-0.obj',
    author: 'designer',
    createdAt: '2025-10-26'
  },
  {
    id: 3,
    name: '产品3',
    description: '智能设备3D交互展示',
    thumbnail: '/images/model3.png',
    url: '/models/modelyasuo.glb',
    author: 'designer',
    createdAt: '2025-10-25'
  },
  {
    id: 4,
    name: '产品4',
    description: '定制化3D模型解决方案',
    thumbnail: '/images/model1.png',
    url: '/models/test3_result-0.obj',
    author: 'creator',
    createdAt: '2025-10-24'
  },
  {
    id: 5,
    name: '产品5',
    description: '数字孪生展示平台',
    thumbnail: '/images/model2.png',
    url: '/models/接触网一楼_result-0.obj',
    author: 'artist',
    createdAt: '2025-10-23'
  }
]
