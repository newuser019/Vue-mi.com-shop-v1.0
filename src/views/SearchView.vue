<template>
    <div class="home">
        <div class="container">
            <div class="home-brick-box xm-plain-box">
                <div class="box-hd clearfix">
                    <h2 class="title">搜索结果：{{ route.query.q }}</h2>
                </div>
                <div class="box-bd">
                    <div v-if="products.length > 0">
                        <ul class="brick-list">
                            <BrickGoods v-for="prod in products" :key="prod.id" :prod="prod" />
                        </ul>
                    </div>
                    <div v-else class="no-data">
                        <p>没有找到商品，请更换关键词重试</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
// import { getProducts } from '@/api/productApi'
import BrickGoods from '@/components/BrickGoods.vue'

const route = useRoute()
const products = ref([])
// onMounted(async () => {
//     const stored = sessionStorage.getItem('searchResult')
//     if (stored) {
//         products.value = JSON.parse(stored)
//         sessionStorage.removeItem('searchResult')
//         return
//     }
//     const keyword = route.query.q || ''
//     if (!keyword) return
//     const allRes = await axios.get('http://localhost:3000/products')
//     const allList = allRes.data
//     const kw = keyword.trim().toLowerCase()
//     products.value = allList.filter((item) => {
//         const name = (item.name || '').toLowerCase()
//         const desc = (item.description || '').toLowerCase()
//         return name.includes(kw) || desc.includes(kw)
//     })
//     console.log('前端过滤后的搜索结果：', products.value)
// })

onMounted(async () => {
    const stored = sessionStorage.getItem('searchResult')
    if (stored) {
        products.value = JSON.parse(stored)
        sessionStorage.removeItem('searchResult')
        return
    }
    // ✅刷新页面后storage为空，走这里调用后端接口
    const keyword = route.query.q || ''
    if (!keyword) return
    try {
        const res = await axios.post('http://localhost:3001/api/search', {
            query: keyword
        })
        products.value = res.data || []
        console.log('search页面直接调用后端返回', products.value)
    } catch (err) {
        console.error(err)
        products.value = []
    }
    //     const allList = await getProducts()
    //     const kw = keyword.trim().toLowerCase()
    //     products.value = allList.filter((item) => {
    //         const name = (item.name || '').toLowerCase()
    //         const desc = (item.description || '').toLowerCase()
    //         return name.includes(kw) || desc.includes(kw)
    //     })
    // } catch (e) {
    //     // 错误已处理
    // }
})
</script>

<style scoped>
.home {
    background-color: #f5f5f5;
    min-height: calc(100vh - 220px);
    padding: 30px 0;
}
.container {
    width: 1226px;
    margin: 0 auto;
}
.home-brick-box {
    background: #f5f5f5;
    margin-bottom: 30px;
}
.box-hd {
    height: 58px;
    position: relative;
    border-bottom: 1px solid #e0e0e0;
    margin-bottom: 14px;
}
.box-hd .title {
    font-size: 22px;
    font-weight: 200;
    line-height: 58px;
    color: #333;
    float: left;
}
/*搜索页：无侧边栏，一行5个商品 */
.brick-list {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 14px;
    margin: 0;
    padding: 0;
}
.no-data {
    text-align: center;
    font-size: 16px;
    color: #999;
    padding: 60px 0;
}
</style>
