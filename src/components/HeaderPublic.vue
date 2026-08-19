<template>
    <div class="site-topbar">
        <div class="container">
            <div class="topbar-nav">
                <router-link to="/">小米商城</router-link><span>|</span> <a href="#">MIUI</a><span>|</span>
                <a href="#">IoT</a><span>|</span> <a href="#">云服务</a><span>|</span> <a href="#">天星数科</a
                ><span>|</span> <a href="#">有品</a><span>|</span> <a href="#">小爱开放平台</a><span>|</span>
                <a href="#">企业团购</a><span>|</span> <a href="#">资质证照</a><span>|</span> <a href="#">协议规则</a
                ><span>|</span> <a href="#">下载app</a><span>|</span> <a href="#">Select Location</a>
            </div>
            <div class="topbar-cart">
                <router-link to="/cart">🛒购物车（{{ userStore.cartTotal }}）</router-link>
            </div>
            <div class="topbar-info">
                <template v-if="userStore.loginStatus === '1'">
                    <span>用户</span><span>|</span> <a @click="handleLogout" href="javascript:;">退出登录</a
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
                <input class="search-text" placeholder="小米15 Ultra" />
                <button class="search-btn">搜索</button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/useUser'
import request from '../api/request'

const router = useRouter()
const userStore = useUserStore()
const cartNum = ref(0)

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

// 退出登录
function handleLogout() {
    userStore.logout()
    router.push('/login')
}

onMounted(() => {
    // 页面加载，刷新右上角购物车数字
    userStore.refreshCartCount()
})

// 登录状态变化，刷新购物车数量
watch(
    () => userStore.loginUserId,
    () => {
        // 页面加载，刷新右上角购物车数字
        userStore.refreshCartCount()
    },
)

// ✅对外暴露方法，别的页面可以导入<Header ref="headerRef"/>调用 getCartCount()
// defineExpose({ getCartCount })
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
    margin: 0 4px;
}
.site-topbar a:hover {
    color: #fff;
}
.topbar-nav {
    float: left;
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
