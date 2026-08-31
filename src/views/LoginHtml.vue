<template>
    <div class="login-wrap">
        <div class="login-register-wrap">
            <div class="brand-section">
                <div class="brand-logo">
                    <img src="/images/logo-mi2.png" alt="小米logo" />
                </div>
                <h1 class="brand-title">欢迎回来</h1>
                <p class="brand-desc">登录账号<br />开始你的精彩旅程</p>
            </div>
            <div class="form-section">
                <div v-if="msg.show" :class="['message', msg.type]">{{ msg.text }}</div>
                <form @submit.prevent="handleLogin">
                    <div class="form-group">
                        <label>用户名</label>
                        <input v-model="form.username" type="text" placeholder="请输入用户名" />
                    </div>
                    <div class="form-group">
                        <label>密码</label>
                        <input v-model="form.password" type="password" placeholder="请输入密码" />
                    </div>
                    <button type="submit" class="submit-btn" :disabled="loading">
                        {{ loading ? '登录中' : '登录' }}
                    </button>
                </form>
                <div class="switch-page">没有账号？<router-link to="/register">立即注册</router-link></div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/useUser'
import request from '../api/request'
import { getUsers } from '@/api/userApi'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 如果已经登录直接跳首页
onMounted(() => {
    if (userStore.loginStatus === '1') {
        router.push('/')
    }
})

const form = ref({
    username: '',
    password: '',
})
const loading = ref(false)
const msg = ref({ show: false, type: '', text: '' })

// async function handleLogin() {
//     if (!form.value.username || !form.value.password) {
//         msg.value = { show: true, type: 'error', text: '请输入账号密码' }
//         return
//     }
//     loading.value = true
//     try {
//         const users = await request('/users')
//         const loginUser = users.find((u) => u.username === form.value.username && u.password === form.value.password)
//         if (loginUser) {
//             //登录成功，保存用户id到pinia
//             userStore.login(loginUser.id)
//             msg.value = { show: true, type: 'success', text: '登录成功' }

//             // 读取守卫传过来要回跳的地址
//             const redirectPath = route.query.redirect

//             setTimeout(() => {
//                 if (redirectPath) {
//                     router.push(redirectPath)
//                 } else {
//                     router.push('/')
//                 }
//             }, 1000)
//         } else {
//             msg.value = { show: true, type: 'error', text: '用户名或密码错误' }
//         }
//     } catch (_err) {
//         msg.value = { show: true, type: 'error', text: '服务器连接失败，请启动json‑server' }
//     } finally {
//         loading.value = false
//     }
// }

async function handleLogin() {
    if (!form.value.username || !form.value.password) {
        msg.value = { show: true, type: 'error', text: '请输入账号密码' }
        return
    }
    loading.value = true
    try {
        const users = await getUsers()
        const loginUser = users.find((u) => u.username === form.value.username && u.password === form.value.password)
        if (loginUser) {
            userStore.login(loginUser.id)
            msg.value = { show: true, type: 'success', text: '登录成功' }
            const redirectPath = route.query.redirect
            setTimeout(() => {
                router.push(redirectPath || '/')
            }, 1000)
        } else {
            msg.value = { show: true, type: 'error', text: '用户名或密码错误' }
        }
    } catch (_err) {
        // 错误已由拦截器处理，此处可额外提示
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.login-wrap {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
