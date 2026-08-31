// import { createRouter, createWebHistory } from 'vue-router'
// import { useUserStore } from '../stores/useUser'

// import HomeHtml from '../views/HomeHtml.vue'
// // import LoginHtml from '../views/LoginHtml.vue'
// // import RegisterHtml from '../views/RegisterHtml.vue'
// // import GoodsHtml from '../views/GoodsHtml.vue'
// // import CartHtml from '../views/CartHtml.vue'
// import SearchView from '../views/SearchView.vue'
// const routes = [
//     { path: '/', component: HomeHtml },
//     { path: '/login', component: () => import('../views/LoginHtml.vue'), meta: { hideLayout: true } },
//     { path: '/register', component: () => import('../views/RegisterHtml.vue'), meta: { hideLayout: true } },
//     { path: '/goods/:id', component: () => import('../views/GoodsHtml.vue'), meta: { requiresAuth: true } },
//     { path: '/cart', component: () => import('../views/CartHtml.vue'), meta: { requiresAuth: true } },
//     { path: '/search', component: SearchView },
// ]

// const router = createRouter({
//     history: createWebHistory(),
//     routes,
// })

// // 路由守卫：购物车页面必须登录，没登录跳login
// router.beforeEach((to, from) => {
//     const userStore = useUserStore()
//     if (to.meta.requiresAuth) {
//         if (userStore.loginStatus !== '1') {
//             // return '/login'
//             // 把目标页面地址通过 query 参数传给登录页
//             return { path: '/login', query: { redirect: to.fullPath } }
//         }
//     }
// })

// export default router

import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '../stores/useUser'
// 布局组件
import Layout from '../layouts/LayoutApp.vue'

const routes = [
    // 嵌套路由：使用Layout布局
    {
        path: '/',
        component: Layout,
        children: [
            { path: '', component: () => import('../views/HomeHtml.vue') },
            { path: 'search', component: () => import('../views/SearchView.vue') },
            { path: 'goods/:id', component: () => import('../views/GoodsHtml.vue'), meta: { requiresAuth: true } },
            { path: 'cart', component: () => import('../views/CartHtml.vue'), meta: { requiresAuth: true } },
        ],
    },
    // 不需要Layout（隐藏头部底部）
    { path: '/login', component: () => import('../views/LoginHtml.vue'), meta: { hideLayout: true } },
    { path: '/register', component: () => import('../views/RegisterHtml.vue'), meta: { hideLayout: true } },
    {
        path: '/:pathMatch(.*)*',
        component: () => import('../views/Page404.vue'),
    },
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
})

// 路由守卫：需要登录的页面
router.beforeEach((to, from) => {
    const userStore = useUserStore()
    if (to.meta.requiresAuth) {
        if (userStore.loginStatus !== '1') {
            return { path: '/login', query: { redirect: to.fullPath } }
        }
    }
})

export default router
