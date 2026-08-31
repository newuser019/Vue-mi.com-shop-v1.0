<template>
    <div class="site-topbar">
        <div class="container">
            <div class="topbar-nav">
                <router-link to="/">小米官网</router-link><span>|</span> <a href="#">小米商城</a><span>|</span>
                <a href="#">小米澎湃OS</a><span>|</span> <a href="#">小米汽车</a><span>|</span> <a href="#">云服务</a
                ><span>|</span> <a href="#">IoT</a><span>|</span> <a href="#">有品</a><span>|</span>
                <a href="#">小爱开放平台</a><span>|</span> <a href="#">资质证照</a><span>|</span>
                <a href="#">协议规则</a><span>|</span> <a href="#">下载app</a><span>|</span>
                <a href="#">Select Location</a>
            </div>
            <div class="topbar-cart">
                <router-link to="/cart">🛒购物车（{{ userStore.cartTotal }}）</router-link>
            </div>
            <div class="topbar-info">
                <template v-if="userStore.loginStatus === '1'">
                    <a href="#">用户</a><span>|</span> <a @click="handleLogout" href="javascript:;">退出登录</a
                    ><span>|</span>
                    <a href="#">消息通知</a>
                </template>
                <template v-else>
                    <router-link to="/login">登录</router-link><span>|</span>
                    <router-link to="/register">注册</router-link><span>|</span>
                    <a href="#">消息通知</a>
                </template>
            </div>
        </div>
    </div>
    <!-- 下面是网站主导航，复刻原来html的header头部（新增！！） -->
    <div class="site-header">
        <div class="container">
            <div class="header-logo">
                <router-link to="/" class="logo">小米官网</router-link>
            </div>
            <div class="header-nav">
                <ul class="nav-list">
                    <li class="nav-item"><a href="#">Xiaomi手机</a></li>
                    <li class="nav-item"><a href="#">Redmi手机</a></li>
                    <li class="nav-item"><a href="#">电视</a></li>
                    <li class="nav-item"><a href="#">笔记本</a></li>
                    <li class="nav-item"><a href="#">平板</a></li>
                    <li class="nav-item"><a href="#">家电</a></li>
                    <li class="nav-item"><a href="#">路由器</a></li>
                    <li class="nav-item"><a href="#">服务</a></li>
                    <li class="nav-item"><a href="#">社区</a></li>
                </ul>
            </div>
            <div class="header-search">
                <input v-model="keyword" @keyup.enter="smartSearch" class="search-text" placeholder="搜你想要的..." />
                <button @click="smartSearch" class="search-btn">搜索</button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/useUser'
import { getProducts } from '@/api/productApi' // 可选项
// import request from '../api/request'
import axios from 'axios'

const router = useRouter()
const userStore = useUserStore()
// const cartNum = ref(0)

// 定义搜索关键词
const keyword = ref('')

const BACKEND_URL = 'http://localhost:3001' // 后端地址
// 获取购物车数量
// async function getCartCount() {
//     if (!userStore.loginUserId) {
//         cartNum.value = 0
//         return
//     }
//     try {
//         const user = await request(`/users/${userStore.loginUserId}`)
//         let total = 0
//         user.cart.forEach((item) => {
//             total += item.num
//         })
//         cartNum.value = total
//     } catch (_err) {
//         cartNum.value = 0
//     }
// }
// async function smartSearch() {
//     const q = keyword.value.trim()
//     if (!q) return

//     try {
//         // 请求后端智能搜索
//         const res = await axios.post(`${BACKEND_URL}/api/search`, { query: q })
//         const products = res.data // 已是最新搜索结果

//         // 将结果传递到搜索结果页（通过路由状态或 query 参数）
//         // 方式1：使用 query 传递商品 ID 列表（若商品少）
//         // 方式2：使用 sessionStorage 或 pinia 临时存储
//         sessionStorage.setItem('searchResult', JSON.stringify(products))
//         router.push({ path: '/search', query: { q: q } }) // 保留原词，结果从 storage 读取
//     } catch (error) {
//         console.error('智能搜索失败:', error)
//         // 降级：直接跳转，让搜索结果页自己用关键词搜索
//         router.push({ path: '/search', query: { q: q } })
//     }
// }

// // 退出登录
// function handleLogout() {
//     userStore.logout()
//     router.push('/login')
// }

// onMounted(() => {
//     // 页面加载，刷新右上角购物车数字
//     userStore.refreshCartCount()
// })

// // 登录状态变化，刷新购物车数量
// watch(
//     () => userStore.loginUserId,
//     () => {
//         // 页面加载，刷新右上角购物车数字
//         userStore.refreshCartCount()
//     },
// )

// // ✅对外暴露方法，别的页面可以导入<Header ref="headerRef"/>调用 getCartCount()
// // defineExpose({ getCartCount })

// 修改后的智能搜索：优先调用后端百炼接口，失败降级前端过滤
async function smartSearch() {
    const q = keyword.value.trim()
    if (!q) return

    try {
        // 请求后端3001/api/search，内部调用阿里云百炼大模型
        const res = await axios.post(`${BACKEND_URL}/api/search`, { query: q })
        const filtered = res.data
        // .items || []
        sessionStorage.setItem('searchResult', JSON.stringify(filtered))
        router.push({ path: '/search', query: { q } })
    } catch (err) {
        console.error('后端智能搜索接口失败，降级前端搜索', err)
        // 后端报错（百炼接口报错 / 服务挂掉） → 走前端简单过滤
        const all = await getProducts()
        const filtered = all.filter((item) => {
            const name = (item.name || '').toLowerCase()
            const desc = (item.description || '').toLowerCase()
            return name.includes(q.toLowerCase()) || desc.includes(q.toLowerCase())
        })
        sessionStorage.setItem('searchResult', JSON.stringify(filtered))
        router.push({ path: '/search', query: { q } })
    }
}

function handleLogout() {
    userStore.logout()
    router.push('/login')
}

onMounted(() => {
    // 如果已登录，确保购物车加载（但 login 时已调用 loadCart，此处无需重复）
    // 但若页面刷新时 store 从持久化恢复 loginUserId，但 cartItems 为空，需重新加载
    if (userStore.loginStatus === '1' && userStore.cartItems.length === 0) {
        userStore.loadCart()
    }
})
</script>

<style scoped>
.site-topbar {
    height: 40px;
    background: #333;
    font-size: 12px;
    color: #b0b0b0;
    line-height: 40px;
}
.container {
    width: 1226px;
    margin: 0 auto;
}
.site-topbar a {
    color: #b0b0b0;
    margin: 0 2px;
}
.site-topbar a:hover {
    color: #fff;
}
.topbar-nav {
    float: left;
}

.topbar-nav span {
    margin: 0 0.3em;
    color: #424242;
}
.topbar-cart {
    float: right;
    width: 120px;
    background: #424242;
    text-align: center;
}
.topbar-info {
    float: right;
}

.topbar-info a {
    margin: 0 5px;
}

.topbar-info span {
    margin: 0 0.3em;
    color: #424242;
}

/* 主导航 site-header */
.site-header {
    height: 100px;
    background: #fff;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}
.header-logo {
    float: left;
    width: 62px;
    margin-top: 22px;
}
.logo {
    display: block;
    width: 56px;
    height: 56px;
    background: url('/images/logo-mi2.png') no-repeat;
    background-size: 56px;
    text-indent: -9999px;
    overflow: hidden;
}
.header-nav {
    float: left;
    width: 820px;
    margin-left: 30px;
}
.nav-list {
    display: flex;
    height: 100px;
    align-items: center;
    flex-wrap: nowrap;
    margin-left: 145px;
}
.nav-item {
    margin: 0 10px;
}
.nav-item a {
    font-size: 16px;
    color: #333;
}
.nav-item a:hover {
    color: #ff6700;
}
.header-search {
    float: right;
    width: 296px;
    margin-top: 25px;
}
.search-text {
    width: 244px;
    height: 50px;
    padding: 0 10px;
    border: 1px solid #e0e0e0;
    border-right: none;
    float: left;
    outline: none;
}
.search-text:focus {
    border-color: #ff6700;
}
.search-btn {
    width: 52px;
    height: 50px;
    background: #fff;
    border: 1px solid #e0e0e0;
    border-left: none;
    cursor: pointer;
}
.search-btn:hover {
    background: #ff6700;
    border-color: #ff6700;
    color: #fff;
}
</style>
