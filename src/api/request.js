// import axios from 'axios'

// const service = axios.create({
//   baseURL: 'http://localhost:3000',
//   timeout: 10000,
// })

// // 请求拦截器
// service.interceptors.request.use((config) => {
//   return config
// })
// //响应拦截器
// service.interceptors.response.use(
//   (res) => {
//     return res.data
//   },
//   (err) => {
//     console.error('接口错误', err)
//     return Promise.reject(err)
//   },
// )

// export default service

// src/api/request.js
import axios from 'axios'

const service = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
    timeout: 10000,
})

// 请求拦截器（可添加 token 等）
service.interceptors.request.use(
    (config) => {
        // 可在此统一加认证头
        return config
    },
    (error) => Promise.reject(error),
)

// 响应拦截器（统一处理错误，直接返回 data）
service.interceptors.response.use(
    (response) => {
        // 如果后端返回的数据结构是 { code, data, msg } 等可在此统一处理
        return response.data
    },
    (error) => {
        // 统一错误提示（现阶段使用 alert，后续可替换为全局 Toast）
        let msg = '请求失败，请稍后重试'
        if (error.response) {
            const status = error.response.status
            switch (status) {
                case 401:
                    msg = '登录已过期，请重新登录'
                    // 可在此触发退出登录
                    break
                case 404:
                    msg = '请求资源不存在'
                    break
                case 500:
                    msg = '服务器内部错误'
                    break
                default:
                    msg = error.response.data?.message || msg
            }
        } else if (error.request) {
            msg = '网络连接异常，请检查网络'
        }
        alert(msg) // 临时方案，建议替换为统一 Toast 组件
        return Promise.reject(error)
    },
)

export default service
