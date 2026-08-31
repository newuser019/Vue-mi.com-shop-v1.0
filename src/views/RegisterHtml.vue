<template>
    <div class="register-page">
        <div class="login-register-wrap">
            <div class="brand-section">
                <div class="brand-logo">📱</div>
                <h1 class="brand-title">新用户注册</h1>
                <p class="brand-desc">注册账号开启全新体验</p>
            </div>
            <div class="form-section">
                <div v-if="msg.show" :class="['message', msg.type]">{{ msg.text }}</div>
                <form @submit.prevent="handleRegister">
                    <div class="form-group">
                        <label>用户名</label>
                        <input v-model="form.username" type="text" placeholder="用户名至少3位" />
                    </div>
                    <div class="form-group">
                        <label>密码</label>
                        <input v-model="form.password" type="password" placeholder="密码至少6位" />
                    </div>
                    <div class="form-group">
                        <label>确认密码</label>
                        <input v-model="form.confirmPwd" type="password" placeholder="再次输入密码" />
                    </div>
                    <div class="form-group">
                        <label>昵称(选填)</label>
                        <input v-model="form.nickname" type="text" placeholder="昵称" />
                    </div>
                    <button class="submit-btn" :disabled="loading">
                        {{ loading ? '注册中...' : '注册' }}
                    </button>
                </form>
                <div class="switch-page">已有账号？<router-link to="/login">去登录</router-link></div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import request from '../api/request'
import { getUsers, createUser } from '@/api/userApi'

const router = useRouter()
const loading = ref(false)
const msg = ref({ show: false, type: '', text: '' })
const form = ref({
    username: '',
    password: '',
    confirmPwd: '',
    nickname: '',
})

async function handleRegister() {
    const { username, password, confirmPwd, nickname } = form.value
    if (!username || !password) {
        msg.value = { show: true, type: 'error', text: '请填写用户名密码' }
        return
    }
    if (username.length < 3) {
        msg.value = { show: true, type: 'error', text: '用户名至少3位' }
        return
    }
    if (password.length < 6) {
        msg.value = { show: true, type: 'error', text: '密码至少6位' }
        return
    }
    if (password !== confirmPwd) {
        msg.value = { show: true, type: 'error', text: '两次密码不一致' }
        return
    }
    loading.value = true
    // try {
    //     const userList = await request('/users')
    //     const existUser = userList.find((u) => u.username === username)
    //     if (existUser) {
    //         msg.value = { show: true, type: 'error', text: '用户名已存在' }
    //         loading.value = false
    //         return
    //     }
    //     const newUser = {
    //         username,
    //         password,
    //         nickname: nickname || username,
    //         createTime: new Date().toISOString(),
    //         cart: [],
    //     }
    //     await request.post('/users', newUser)
    //     msg.value = { show: true, type: 'success', text: '注册成功，跳转登录页' }
    //     setTimeout(() => router.push('/login'), 1200)
    // } catch (_err) {
    //     msg.value = { show: true, type: 'error', text: '服务器异常，请确认json‑server已启动' }
    // } finally {
    //     loading.value = false
    // }
    try {
        const userList = await getUsers()
        if (userList.find((u) => u.username === form.value.username)) {
            msg.value = { show: true, type: 'error', text: '用户名已存在' }
            loading.value = false
            return
        }
        const newUser = {
            username: form.value.username,
            password: form.value.password,
            nickname: form.value.nickname || form.value.username,
            createTime: new Date().toISOString(),
            cart: [],
        }
        await createUser(newUser)
        msg.value = { show: true, type: 'success', text: '注册成功，跳转登录页' }
        setTimeout(() => router.push('/login'), 1200)
    } catch (_err) {
        // 错误已处理
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.register-page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
