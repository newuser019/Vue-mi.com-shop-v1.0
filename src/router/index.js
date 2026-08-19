import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/useUser'

import HomeHtml from '../views/HomeHtml.vue'
import LoginHtml from '../views/LoginHtml.vue'
import RegisterHtml from '../views/RegisterHtml.vue'
import GoodsHtml from '../views/GoodsHtml.vue'
import CartHtml from '../views/CartHtml.vue'

const routes = [
    { path: '/', component: HomeHtml },
    { path: '/login', component: () => import('../views/LoginHtml.vue'), meta: { hideLayout: true } },
    { path: '/register', component: () => import('../views/RegisterHtml.vue'), meta: { hideLayout: true } },
    { path: '/goods/:id', component: () => import('../views/GoodsHtml.vue'), meta: { requiresAuth: true } },
    { path: '/cart', component: () => import('../views/CartHtml.vue'), meta: { requiresAuth: true } },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

// 路由守卫：购物车页面必须登录，没登录跳login
router.beforeEach((to, from) => {
    const userStore = useUserStore()
    if (to.meta.requiresAuth) {
        if (userStore.loginStatus !== '1') {
            // return '/login'
            // 把目标页面地址通过 query 参数传给登录页
            return { path: '/login', query: { redirect: to.fullPath } }
        }
    }
})

export default router
