import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

// 创建axios实例
const service = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers['Authorization'] = `Bearer ${userStore.token}`
    }
    // 如果是商家API，根据用户类型处理
    if (config.url.startsWith('/merchant/')) {
      // 排除不需要权限验证的接口
      const publicMerchantApis = ['/merchant/register', '/merchant/login']
      const isPublicApi = publicMerchantApis.some(api => config.url.includes(api))
      
      if (!isPublicApi) {
        if (userStore.userInfo && userStore.userInfo.userType === 'merchant') {
          // 商家用户访问，添加商家ID请求头
          if (userStore.userInfo.id) {
            config.headers['X-Merchant-ID'] = userStore.userInfo.id
          } else {
            console.error('商家ID未找到')
            return Promise.reject(new Error('商家ID未找到'))
          }
        } else if (userStore.userInfo && userStore.userInfo.userType === 'admin') {
          // 管理员用户访问，不需要添加商家ID请求头
          // 管理员可以访问所有商家相关的API
        } else {
          console.error('用户类型不正确或未登录')
          return Promise.reject(new Error('权限不足'))
        }
      }
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    
    // 如果返回的状态码不是200，说明接口有问题，应该提示错误
    if (res.code !== 200) {
      ElMessage({
        message: res.message || '请求失败',
        type: 'error',
        duration: 5 * 1000
      })
      
      // 401: 未登录或token过期
      if (res.code === 401) {
        const userStore = useUserStore()
        userStore.logoutAction()
        window.location.href = '/login'
      }
      
      return Promise.reject(new Error(res.message || '请求失败'))
    } else {
      return res
    }
  },
  error => {
    console.error('响应错误:', error)
    ElMessage({
      message: error.message || '网络错误',
      type: 'error',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

export default service