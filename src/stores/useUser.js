import { defineStore } from 'pinia'
import request from '../api/request'

export const useUserStore = defineStore('user', {
    state: () => ({
        loginStatus: '', // '1'登录，''未登录
        loginUserId: '',
        cartTotal: 0, // 购物车商品总数量（所有商品num相加）
    }),
    actions: {
        login(uid) {
            this.loginStatus = '1'
            this.loginUserId = uid
        },
        logout() {
            this.loginStatus = ''
            this.loginUserId = ''
            this.cartTotal = 0 // 退出登录清空购物车计数
        },
        // 新增：拉取后端，更新全局购物车总数
        async refreshCartCount() {
            if (!this.loginUserId) {
                this.cartTotal = 0
                return
            }
            try {
                const res = await request(`/users/${this.loginUserId}`)
                const cartArr = res.cart || []
                // 累加每个商品的num，得到购物车总件数
                this.cartTotal = cartArr.reduce((sum, item) => sum + item.num, 0)
            } catch (err) {
                console.error('获取购物车数量失败', err)
                this.cartTotal = 0
            }
        },
    },
    persist: true, // 开启本地localStorage持久化
})
