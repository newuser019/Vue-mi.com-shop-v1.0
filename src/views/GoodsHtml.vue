<template>
    <div class="goods-page">
        <div class="container">
            <div v-if="loading" class="loading-tip">加载商品...</div>
            <div v-else-if="goods">
                <!--面包屑-->
                <div class="nav-bar">
                    <div class="bread-nav">
                        <router-link to="/">首页</router-link>
                        <span> > </span>
                        <span class="cat-text">{{ goods.category }}</span>
                        <span> > </span>
                        <span class="goods-name-text">{{ goods.name }}</span>
                    </div>
                    <div class="right">
                        <a href="#">概述页</a>
                        <a href="#">参数页</a>
                        <a href="#">F码通道</a>
                        <a href="#">咨询客服</a>
                        <a href="#">用户评价</a>
                    </div>
                </div>

                <div class="product-main">
                    <div class="product-wrap">
                        <!--左侧大图+缩略图-->
                        <div class="product-gallery">
                            <div class="main-img">
                                <img :src="currentImg || goods.image || defaultImg" alt="" />
                            </div>
                            <div class="thumb-list">
                                <div
                                    v-for="(img, idx) in imgArr"
                                    :key="idx"
                                    class="thumb"
                                    :class="{ active: currentImgIndex === idx }"
                                    @click="currentImgIndex = idx"
                                >
                                    <img :src="img || defaultImg" alt="" />
                                </div>
                            </div>
                        </div>

                        <!--右侧商品信息-->
                        <div class="product-info">
                            <div class="product-brand">{{ goods.name.split(' ')[0] }}</div>
                            <h1 class="product-name">{{ goods.name }}</h1>
                            <p class="product-sub">{{ goods.description || '全新旗舰商品' }}</p>

                            <!--销量、上架时间-->
                            <div class="extra-info">
                                <div class="extra-item">
                                    <span class="extra-label">累计销量</span>
                                    <span class="extra-value">{{ goods.sales || 0 }}</span>
                                </div>
                                <div class="extra-item">
                                    <span class="extra-label">商品上架时间</span>
                                    <span class="extra-value">{{ goods.createTime || '暂无' }}</span>
                                </div>
                            </div>

                            <!--价格区域-->
                            <div class="product-price">
                                <span class="price-now"><span class="symbol">¥</span>{{ currentPrice }}</span>
                                <!-- prettier-ignore -->
                                <span class="price-old" v-if="Number(currentOriginalPrice) > 0">¥{{ currentOriginalPrice }}</span>
                                <span class="price-tag" :class="{ outStock: goods.stock <= 0 }">
                                    {{ goods.stock > 0 ? `有现货(${goods.stock})` : '暂时缺货' }}
                                </span>
                            </div>

                            <!--规格选择-->
                            <div class="spec-section" v-if="goods.versions?.length">
                                <div class="spec-label">选择规格</div>
                                <div class="spec-options">
                                    <span
                                        class="spec-item"
                                        :class="{ active: activeSpecIndex === i }"
                                        v-for="(ver, i) in goods.versions"
                                        :key="i"
                                        @click="handleSelectVersion(i)"
                                    >
                                        {{ ver.name }}
                                    </span>
                                </div>
                            </div>

                            <!--颜色选择 圆形色块-->
                            <div class="color-section">
                                <div class="color-label">选择颜色</div>
                                <div class="color-options">
                                    <span
                                        class="color-item"
                                        :class="[c.class, { active: activeColorIndex === i }]"
                                        v-for="(c, i) in colorList"
                                        :key="i"
                                        @click="activeColorIndex = i"
                                    >
                                        <span class="color-name">{{ c.name }}</span>
                                    </span>
                                </div>
                            </div>

                            <!--库存配送信息【修复：绑定响应式地址变量】-->
                            <div class="meta-info">
                                <div class="meta-item">
                                    <span class="meta-label">配送</span>
                                    <span class="meta-value">
                                        {{ deliverAddr }}
                                        <span class="modify" @click="changeAddr">修改</span>
                                    </span>
                                </div>
                                <div class="meta-item">
                                    <span class="meta-label">库存</span>
                                    <span class="meta-value">
                                        <span class="stock" v-if="goods.stock > 0">有现货</span>
                                        <span class="out-stock" v-else>缺货</span>
                                    </span>
                                </div>
                                <div class="meta-item">
                                    <span class="badge-self">小米自营</span>
                                </div>
                            </div>

                            <!--未登录提示栏-->
                            <div class="login-tip" v-if="userStore.loginStatus !== '1'">
                                <span class="tip-text">🔒 为方便您购买，请提前登录</span>
                                <button class="btn-login" @click="$router.push('/login')">立即登录</button>
                            </div>

                            <!--操作按钮-->
                            <div class="action-bar">
                                <button class="btn-cart" @click="handleAddCart" :disabled="goods.stock <= 0">
                                    🛒 加入购物车
                                </button>
                                <button class="btn-fav" @click="handleFav">🤍 收藏</button>
                                <span class="service-entry" @click="alert('正在连接人工客服')">💬 人工客服</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div v-else>商品不存在</div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/useUser'
import request from '../api/request'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const goods = ref(null)
const activeSpecIndex = ref(0)
const activeColorIndex = ref(0)
const defaultImg = 'https://picsum.photos/id/1/500/500'

//颜色配置
const colorList = ref([
    { name: '黑色', class: 'color-black' },
    { name: '海风蓝', class: 'color-blue' },
    { name: '丹霞红', class: 'color-red' },
])

//多图处理
const imgArr = computed(() => {
    if (!goods.value) return []
    if (Array.isArray(goods.value.image)) return goods.value.image
    return [goods.value.image]
})
const currentImgIndex = ref(0)
const currentImg = computed(() => imgArr.value[currentImgIndex.value])

//当前价格（切换版本更新）
const currentPrice = ref(0)
const currentOriginalPrice = ref(0)

//配送地址响应式变量
const deliverAddr = ref('北京北京市海淀区清河街道')

//修改地址弹窗
function changeAddr() {
    const addr = prompt('输入新配送地址：', deliverAddr.value)
    if (addr) {
        deliverAddr.value = addr
    }
}

//切换版本处理函数
function handleSelectVersion(index) {
    activeSpecIndex.value = index
    const ver = goods.value.versions[index]
    currentPrice.value = ver.price
    currentOriginalPrice.value = ver.originalPrice
}

//收藏
function handleFav() {
    if (userStore.loginStatus !== '1') {
        alert('登录后才可收藏商品')
        router.push('/login')
        return
    }
    alert('收藏功能模拟')
}

//加载商品
async function loadGoodsDetail() {
    loading.value = true
    try {
        const id = route.params.id
        goods.value = await request(`/products/${id}`)
        if (goods.value.versions?.length > 0) {
            currentPrice.value = goods.value.versions[0].price ?? 0
            currentOriginalPrice.value = goods.value.versions[0].originalPrice ?? 0
        } else {
            currentPrice.value = goods.value.price ?? 0
            currentOriginalPrice.value = goods.value.originalPrice ?? 0
        }
    } catch (_err) {
        alert('商品加载失败')
    } finally {
        loading.value = false
    }
}

//加入购物车【修复版本商品存入购物车缺少顶层price】
// async function handleAddCart() {
//     if (userStore.loginStatus !== '1') {
//         alert('请先登录')
//         router.push('/login')
//         return
//     }
//     const specText = `${goods.value.versions?.[activeSpecIndex.value]?.name || '标准版'} ${colorList.value[activeColorIndex.value].name}`

//     const user = await request(`/users/${userStore.loginUserId}`)
//     let cartArr = user.cart || []

//     const existIdx = cartArr.findIndex((item) => item.product.id === goods.value.id && item.spec === specText)

//     let selectVer = null
//     if (goods.value.versions?.length > 0) {
//         selectVer = goods.value.versions[activeSpecIndex.value]
//     }

//     if (existIdx > -1) {
//         cartArr[existIdx].num += 1
//     } else {
//         const productCopy = { ...goods.value }
//         if (selectVer) {
//             productCopy.price = selectVer.price
//             productCopy.originalPrice = selectVer.originalPrice
//         }
//         cartArr.push({
//             id: Date.now(),
//             product: productCopy,
//             spec: specText,
//             num: 1,
//             checked: true,
//         })
//     }
//     await request.patch(`/users/${userStore.loginUserId}`, { cart: cartArr })
//     alert('✅已加入购物车')
//     await userStore.refreshCartCount()
// }

async function handleAddCart() {
    try {
        if (userStore.loginStatus !== '1') {
            alert('请先登录')
            router.push('/login')
            return
        }
        const specText = `${goods.value.versions?.[activeSpecIndex.value]?.name || '标准版'} ${colorList.value[activeColorIndex.value].name}`
        // 构建商品对象（包含价格信息）
        const product = { ...goods.value }
        if (goods.value.versions?.length) {
            product.price = goods.value.versions[activeSpecIndex.value].price
            product.originalPrice = goods.value.versions[activeSpecIndex.value].originalPrice
        }
        await userStore.addToCart(product, specText, 1)
        alert('✅已加入购物车')
    } catch (e) {
        alert(e.message || '加入购物车失败')
    }
}

onMounted(() => {
    loadGoodsDetail()
})
</script>

<style scoped>
.goods-page {
    background: #f5f5f5;
    min-height: calc(100vh - 220px);
    padding: 30px 0;
}
.container {
    width: 1226px;
    margin: 0 auto;
}
.loading-tip {
    text-align: center;
    padding: 60px 0;
    font-size: 16px;
}

/*面包屑导航 */
.nav-bar {
    height: 63px;
    background: #fff;
    border-top: 1px solid #e0e0e0;
    border-bottom: 1px solid #e0e0e0;
    display: flex;
    align-items: center;
    padding: 0 10px;
    margin-bottom: 20px;
}
.bread-nav {
    font-size: 14px;
    color: #666;
}
.bread-nav a {
    color: #666;
}
.cat-text,
.goods-name-text {
    margin: 0 4px;
}
.nav-bar .right {
    margin-left: auto;
}
.nav-bar .right a {
    font-size: 14px;
    margin-left: 20px;
    color: #616161;
}
.nav-bar .right a:hover {
    color: #ff6700;
}

.product-main {
    background: #fff;
    padding: 30px 0 40px;
}
.product-wrap {
    display: flex;
    gap: 40px;
    padding: 0 10px;
}

/*左侧图片区域 */
.product-gallery {
    flex: 0 0 560px;
}
.main-img {
    width: 560px;
    height: 560px;
    background: #f9f9fa;
    border: 1px solid #f0f0f0;
    border-radius: 4px;
    overflow: hidden;
}
.main-img img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}
.thumb-list {
    display: flex;
    gap: 12px;
    margin-top: 16px;
}
.thumb {
    width: 64px;
    height: 64px;
    border: 2px solid transparent;
    border-radius: 4px;
    overflow: hidden;
    cursor: pointer;
    background: #f5f5f5;
}
.thumb.active {
    border-color: #ff6700;
}
.thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

/*右侧商品信息 */
.product-info {
    flex: 1;
    min-width: 0;
}
.product-brand {
    font-size: 14px;
    color: #ff6700;
    margin-bottom: 6px;
}
.product-name {
    font-size: 28px;
    font-weight: 400;
    color: #333;
    margin-bottom: 2px;
}
.product-sub {
    font-size: 18px;
    color: #b0b0b0;
    font-weight: 300;
    margin-bottom: 16px;
}

.extra-info {
    padding: 10px 0;
    border-top: 1px dashed #eee;
    margin-bottom: 20px;
    display: flex;
    gap: 40px;
    font-size: 14px;
    color: #666;
}
.extra-item .extra-label {
    color: #999;
    margin-right: 6px;
}
.extra-item .extra-value {
    color: #333;
}

.product-price {
    background: #f9f9fa;
    padding: 16px 20px;
    border-radius: 4px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
}
:deep(.product-price .price-now) {
    font-size: 28px;
    color: #ff6700;
    font-weight: 700;
}
:deep(.product-price .symbol) {
    font-size: 20px;
}
:deep(.product-price .price-old) {
    font-size: 16px;
    color: #888;
    text-decoration: line-through;
    margin-left: 12px;
}
.price-tag {
    display: inline-block;
    background: #ff6700;
    color: #fff;
    font-size: 12px;
    padding: 0 10px;
    border-radius: 2px;
    margin-left: 12px;
    line-height: 22px;
}
.price-tag.outStock {
    background: #f44336;
}

.spec-label,
.color-label {
    font-size: 14px;
    color: #999;
    margin-bottom: 10px;
}
.spec-options,
.color-options {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
}
.spec-item {
    padding: 8px 20px;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    user-select: none;
}
.spec-item.active {
    border-color: #ff6700;
    color: #ff6700;
}

/*颜色圆形 */
.color-item {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 2px solid #e0e0e0;
    cursor: pointer;
    position: relative;
}
.color-item.active {
    border-color: #ff6700;
}
.color-item.active::after {
    content: '✓';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: #fff;
    font-weight: bold;
}
.color-name {
    position: absolute;
    bottom: -22px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 12px;
    color: #999;
    white-space: nowrap;
}
.color-black {
    background: #1a1a1a;
}
.color-blue {
    background: #5b9bd5;
}
.color-red {
    background: #c0392b;
}

.meta-info {
    padding: 14px 0;
    border-top: 1px solid #f0f0f0;
    border-bottom: 1px solid #f0f0f0;
    margin-bottom: 20px;
    display: flex;
    flex-wrap: wrap;
    gap: 16px 40px;
    font-size: 14px;
    color: #666;
}
.meta-item .meta-label {
    color: #999;
    margin-right: 6px;
}
.modify {
    color: #ff6700;
    cursor: pointer;
    margin-left: 4px;
}
.stock {
    color: #4caf50;
    font-weight: 500;
}
.out-stock {
    color: #f44336;
}
.badge-self {
    display: inline-block;
    background: #ff6700;
    color: #fff;
    font-size: 12px;
    padding: 0 10px;
    border-radius: 2px;
    line-height: 22px;
}

.login-tip {
    background: #fafafa;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    padding: 14px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
}
.tip-text {
    font-size: 14px;
    color: #666;
}
.btn-login {
    padding: 6px 28px;
    background: #ff6700;
    color: #fff;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
}
.btn-login:hover {
    background: #e65c00;
}

.action-bar {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
}
.btn-cart {
    padding: 14px 60px;
    background: #ff6700;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 18px;
    cursor: pointer;
    font-weight: 500;
}
.btn-cart:hover:not(:disabled) {
    background: #e65c00;
}
.btn-cart:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}
.btn-fav {
    padding: 14px 30px;
    background: #fff;
    color: #333;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
}
.btn-fav:hover {
    border-color: #ff6700;
    color: #ff6700;
}
.service-entry {
    margin-left: auto;
    color: #999;
    cursor: pointer;
    margin-right: 30px;
}
.service-entry:hover {
    color: #ff6700;
}
</style>
