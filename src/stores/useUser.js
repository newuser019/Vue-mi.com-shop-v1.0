// import { defineStore } from 'pinia'
// import request from '../api/request'

// export const useUserStore = defineStore('user', {
//     state: () => ({
//         loginStatus: '', // '1'登录，''未登录
//         loginUserId: '',
//         cartTotal: 0, // 购物车商品总数量（所有商品num相加）
//     }),
//     actions: {
//         login(uid) {
//             this.loginStatus = '1'
//             this.loginUserId = uid
//         },
//         logout() {
//             this.loginStatus = ''
//             this.loginUserId = ''
//             this.cartTotal = 0 // 退出登录清空购物车计数
//         },
//         // 新增：拉取后端，更新全局购物车总数
//         async refreshCartCount() {
//             if (!this.loginUserId) {
//                 this.cartTotal = 0
//                 return
//             }
//             try {
//                 const res = await request(`/users/${this.loginUserId}`)
//                 const cartArr = res.cart || []
//                 // 累加每个商品的num，得到购物车总件数
//                 this.cartTotal = cartArr.reduce((sum, item) => sum + item.num, 0)
//             } catch (err) {
//                 console.error('获取购物车数量失败', err)
//                 this.cartTotal = 0
//             }
//         },
//     },
//     persist: true, // 开启本地localStorage持久化
// })

// src/stores/useUser.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { fetchCart, saveCart } from '@/api/cartApi'

export const useUserStore = defineStore(
    'user',
    () => {
        // 状态
        const loginStatus = ref('') // '1' 登录，'' 未登录
        const loginUserId = ref('')
        const cartItems = ref([]) // 购物车数据

        // 计算属性
        const cartTotal = computed(() => {
            return cartItems.value.reduce((sum, item) => sum + item.num, 0)
        })

        const selectedCount = computed(() => {
            return cartItems.value.filter((i) => i.checked).reduce((sum, item) => sum + item.num, 0)
        })

        const totalMoney = computed(() => {
            return cartItems.value
                .filter((i) => i.checked)
                .reduce((sum, item) => sum + item.product.price * item.num, 0)
        })

        const isAllChecked = computed({
            get: () => cartItems.value.length > 0 && cartItems.value.every((i) => i.checked),
            set: (val) => {
                cartItems.value.forEach((i) => (i.checked = val))
            },
        })

        // 动作
        const login = (uid) => {
            loginStatus.value = '1'
            loginUserId.value = uid
            loadCart() // 登录后自动加载购物车
        }

        const logout = () => {
            loginStatus.value = ''
            loginUserId.value = ''
            cartItems.value = []
        }

        // 加载购物车
        const loadCart = async () => {
            if (!loginUserId.value) {
                cartItems.value = []
                return
            }
            try {
                cartItems.value = await fetchCart(loginUserId.value)
            } catch (e) {
                // 错误已由拦截器处理，此处可做额外清理
                cartItems.value = []
            }
        }

        // 持久化购物车到后端
        const persistCart = async () => {
            if (!loginUserId.value) return
            try {
                await saveCart(loginUserId.value, cartItems.value)
            } catch (e) {
                // 错误已处理
            }
        }

        // 添加商品（若存在则增加数量）
        const addToCart = async (product, spec, num = 1) => {
            if (!loginUserId.value) {
                throw new Error('请先登录')
            }
            const existIdx = cartItems.value.findIndex((item) => item.product.id === product.id && item.spec === spec)
            if (existIdx > -1) {
                cartItems.value[existIdx].num += num
            } else {
                cartItems.value.push({
                    id: Date.now(),
                    product: { ...product },
                    spec,
                    num,
                    checked: true,
                })
            }
            await persistCart()
        }

        // 更新商品数量（增减）
        const updateItemNum = async (index, delta) => {
            const item = cartItems.value[index]
            if (!item) return
            const newNum = item.num + delta
            if (newNum < 1) throw new Error('数量不能小于1')
            item.num = newNum
            await persistCart()
        }

        // 删除单条
        const removeItem = async (index) => {
            cartItems.value.splice(index, 1)
            await persistCart()
        }

        // 批量删除选中
        const removeChecked = async () => {
            cartItems.value = cartItems.value.filter((i) => !i.checked)
            await persistCart()
        }

        // 全选切换（已通过计算属性 setter 实现，但需手动持久化）
        const toggleAll = async (val) => {
            isAllChecked.value = val
            await persistCart()
        }

        return {
            // 状态
            loginStatus,
            loginUserId,
            cartItems,
            // 计算属性
            cartTotal,
            selectedCount,
            totalMoney,
            isAllChecked,
            // 动作
            login,
            logout,
            loadCart,
            addToCart,
            updateItemNum,
            removeItem,
            removeChecked,
            toggleAll,
            persistCart,
        }
    },
    {
        persist: {
            key: 'user-store',
            paths: ['loginStatus', 'loginUserId'], // 只持久化登录信息，购物车每次从后端拉取
        },
    },
)
