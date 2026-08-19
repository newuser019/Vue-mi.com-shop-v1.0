<template>
    <div class="cart-page">
        <div class="container">
            <div class="cart-wrap">
                <h2 class="cart-title">我的购物车</h2>
                <!--表头-->
                <div class="cart-thead">
                    <div class="t-check">选择</div>
                    <div class="t-goods">商品</div>
                    <div class="t-price">单价</div>
                    <div class="t-num">数量</div>
                    <div class="t-sum">小计</div>
                    <div class="t-del">操作</div>
                </div>
                <!--购物车列表-->
                <div v-if="cartList.length > 0">
                    <div class="cart-item" v-for="(item, index) in cartList" :key="item.id">
                        <div class="c-check">
                            <input type="checkbox" v-model="item.checked" @change="saveCart()" />
                        </div>
                        <div class="c-goods">
                            <img :src="item.product.image || 'https://picsum.photos/id/1/80/80'" alt="" />
                            <div>
                                <div class="goods-name">{{ item.product.name }}</div>
                                <div class="goods-spec">{{ item.spec }}</div>
                            </div>
                        </div>
                        <div class="c-price">¥{{ item.product.price }}</div>
                        <div class="c-num">
                            <div class="num-box">
                                <button @click="minusNum(index)">‑</button>
                                <input readonly :value="item.num" />
                                <button @click="plusNum(index)">+</button>
                            </div>
                        </div>
                        <div class="c-sum">¥{{ (item.product.price * item.num).toFixed(2) }}</div>
                        <div class="c-del">
                            <a href="javascript:;" @click="delItem(index)">删除</a>
                        </div>
                    </div>
                </div>
                <!--空购物车-->
                <div v-else class="empty-tip">
                    <p>购物车暂无商品</p>
                    <router-link to="/">去首页选购</router-link>
                </div>
                <!--底部结算栏-->
                <div v-if="cartList.length > 0" class="cart-bottom">
                    <label class="select-all">
                        <input type="checkbox" v-model="checkAll" />
                        <span>全选</span>
                    </label>
                    <button class="batch-del" @click="batchDelete">删除选中商品</button>
                    <div class="total-info">
                        <span
                            >已选商品 <b>{{ selectedCount }}</b> 件，合计：
                            <span class="total-money">¥{{ totalMoney.toFixed(2) }}</span>
                        </span>
                        <button class="btn-pay" @click="handleSettle">去结算</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import { useUserStore } from '../stores/useUser'
import request from '../api/request'

const userStore = useUserStore()
const cartList = ref([])

//计算属性
const selectedCount = computed(() => {
    return cartList.value.filter((i) => i.checked).reduce((sum, item) => sum + item.num, 0)
})
const totalMoney = computed(() => {
    return cartList.value.filter((i) => i.checked).reduce((sum, item) => sum + item.product.price * item.num, 0)
})
//全选
const checkAll = computed({
    get() {
        return cartList.value.length > 0 && cartList.value.every((i) => i.checked)
    },
    set(val) {
        cartList.value.forEach((i) => (i.checked = val))
        saveCart()
    },
})

//加载购物车
async function loadCart() {
    try {
        const user = await request(`/users/${userStore.loginUserId}`)
        cartList.value = user.cart || []
        // ✅加载购物车时同步更新全局计数
        await userStore.refreshCartCount()
    } catch (_err) {
        alert('读取购物车失败，请确认json‑server运行')
    }
}

//保存购物车到后端patch
async function saveCart() {
    await request.patch(`/users/${userStore.loginUserId}`, { cart: cartList.value })
    // ✅关键：保存完购物车，立刻更新全局购物车数量，Header马上响应
    await userStore.refreshCartCount()
}

//数量减
async function minusNum(index) {
    if (cartList.value[index].num <= 1) {
        alert('数量不能小于1')
        return
    }
    cartList.value[index].num--
    await saveCart()
}
//数量加
async function plusNum(index) {
    cartList.value[index].num++
    await saveCart()
}
//单条删除
async function delItem(index) {
    if (!confirm('确定删除该商品？')) return
    cartList.value.splice(index, 1)
    await saveCart()
}
//批量删除选中
async function batchDelete() {
    const selected = cartList.value.filter((i) => i.checked)
    if (selected.length === 0) {
        alert('请勾选要删除的商品')
        return
    }
    if (!confirm(`确定删除选中${selected.length}件商品？`)) return
    cartList.value = cartList.value.filter((i) => !i.checked)
    await saveCart()
}
//结算弹窗
function handleSettle() {
    const selected = cartList.value.filter((i) => i.checked)
    if (selected.length === 0) {
        alert('请勾选商品再结算')
        return
    }
    let tip = `即将结算${selected.length}件商品:\n`
    selected.forEach((item) => {
        tip += `·${item.product.name}【${item.spec}】×${item.num}  ¥${(item.product.price * item.num).toFixed(2)}\n`
    })
    tip += `\n订单总金额：¥${totalMoney.value.toFixed(2)}`
    alert(tip + '\n模拟结算，完成跳转订单页')
}

onMounted(() => {
    loadCart()
})
// 页面被激活时刷新购物车（从商品详情返回购物车）
onActivated(() => {
    loadCart()
})
</script>

<style scoped>
.cart-page {
    background: #f5f5f5;
    min-height: calc(100vh - 220px);
    padding: 30px 0;
}
.container {
    width: 1226px;
    margin: 0 auto;
}
.cart-wrap {
    background: #fff;
    padding: 30px;
}
.cart-title {
    font-size: 24px;
    padding-bottom: 20px;
    border-bottom: 1px solid #eee;
    margin-bottom: 20px;
}
.cart-thead {
    display: flex;
    height: 40px;
    line-height: 40px;
    background: #f7f7f7;
    padding: 0 10px;
}
.t-check {
    width: 80px;
    text-align: center;
}
.t-goods {
    flex: 3;
}
.t-price {
    flex: 1;
    text-align: center;
}
.t-num {
    flex: 1;
    text-align: center;
}
.t-sum {
    flex: 1;
    text-align: center;
}
.t-del {
    width: 100px;
    text-align: center;
}

.cart-item {
    display: flex;
    align-items: center;
    padding: 20px 10px;
    border-bottom: 1px solid #eee;
}
.c-check {
    width: 80px;
    text-align: center;
}
.c-goods {
    flex: 3;
    display: flex;
    align-items: center;
    gap: 15px;
}
.c-goods img {
    width: 80px;
    height: 80px;
    object-fit: contain;
    border: 1px solid #eee;
}
.goods-name {
    font-size: 16px;
    margin-bottom: 6px;
}
.goods-spec {
    font-size: 12px;
    color: #999;
}
.c-price {
    flex: 1;
    text-align: center;
    color: #ff6700;
    font-weight: bold;
}
.num-box {
    display: flex;
    width: 90px;
    margin: 0 auto;
    border: 1px solid #eee;
}
.num-box button {
    width: 30px;
    height: 30px;
    border: none;
    background: #f7f7f7;
    cursor: pointer;
}
.num-box input {
    width: 30px;
    height: 30px;
    border: none;
    text-align: center;
}
.c-sum {
    flex: 1;
    text-align: center;
    color: #ff6700;
    font-weight: bold;
}
.c-del {
    width: 100px;
    text-align: center;
}
.c-del a {
    color: #999;
}
.c-del a:hover {
    color: #f44336;
}

.empty-tip {
    text-align: center;
    padding: 80px 0;
    color: #999;
}
.empty-tip a {
    display: inline-block;
    margin-top: 20px;
    padding: 10px 30px;
    background: #ff6700;
    color: white;
    border-radius: 4px;
}

.cart-bottom {
    margin-top: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 10px;
    background: #f7f7f7;
}
.select-all {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
}
.batch-del {
    padding: 8px 16px;
    border: 1px solid #f44336;
    color: #f44336;
    background: #fff;
    border-radius: 4px;
    cursor: pointer;
}
.total-info {
    display: flex;
    align-items: center;
    gap: 30px;
}
.total-money {
    font-size: 24px;
    color: #ff6700;
    font-weight: bold;
}
.btn-pay {
    padding: 12px 40px;
    background: #ff6700;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 16px;
    cursor: pointer;
}
.btn-pay:hover {
    background: #e65c00;
}
</style>
