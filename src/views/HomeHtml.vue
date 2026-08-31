<template>
    <div class="home">
        <div class="container">
            <!-- 分类 + 轮播 -->
            <div class="home-hero">
                <div class="hero-flex">
                    <div class="site-category">
                        <ul class="site-category-list">
                            <li class="category-item">
                                <a href="#" class="title">手机<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">电视<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">电脑<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">笔记本 平板 显示器<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">出行 穿戴<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">耳机 音箱<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">健康 儿童<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">生活 箱包<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">智能 路由器<em>›</em></a>
                            </li>
                            <li class="category-item">
                                <a href="#" class="title">电源 配件<em>›</em></a>
                            </li>
                        </ul>
                    </div>

                    <div class="hero-swiper" @mouseenter="stopPlay" @mouseleave="autoPlay">
                        <div class="swiper-wrap" :style="{ transform: `translateX(-${currentIndex * 100}%)` }">
                            <div class="swiper-item">
                                <img src="/images/f319c26dd2f4c220bd792e2a07dec377.webp" alt="小米蓝牙音箱 C" />
                            </div>
                            <div class="swiper-item">
                                <img src="/images/BE87E1C930B3376859DE6FBE68746A42.png" alt="小米手环10 Pro" />
                            </div>
                            <div class="swiper-item">
                                <img src="/images/92153989D70EFF14CB8D3B3CD3E0E5AA.png" alt="米家简约商务双肩包" />
                            </div>
                            <div class="swiper-item">
                                <img src="/images/7F56B1C2C8E81FDB4C2AC88E31C906E5.png" alt="米家手持风扇" />
                            </div>
                        </div>
                        <div class="swiper-arrow arrow-left" @click="prevSlide">‹</div>
                        <div class="swiper-arrow arrow-right" @click="nextSlide">›</div>
                        <div class="swiper-dots">
                            <span
                                v-for="(item, idx) in swiperList"
                                :key="idx"
                                class="dot"
                                :class="{ active: currentIndex === idx }"
                                @click="currentIndex = idx"
                            ></span>
                        </div>
                    </div>
                </div>

                <!-- 快捷入口 + 三张广告 -->
                <div class="home-channel">
                    <ul class="channel-list">
                        <li><a href="#">保障服务</a></li>
                        <li><a href="#">企业团购</a></li>
                        <li><a href="#">F码通道</a></li>
                        <li><a href="#">米粉卡</a></li>
                        <li><a href="#">以旧换新</a></li>
                        <li><a href="#">话费充值</a></li>
                    </ul>
                    <ul class="promo-list">
                        <li>
                            <a href="#"><img src="/images/8871821795310769c1d3896c99b12381.png" alt="小米电视" /></a>
                        </li>
                        <li>
                            <a href="#"><img src="/images/e3c300330221ad788569e4fb1e6f932f.jpg" alt="笔记本" /></a>
                        </li>
                        <li>
                            <a href="#"><img src="/images/小爱.webp" alt="小爱音箱" /></a>
                        </li>
                    </ul>
                </div>

                <!-- 横幅广告 -->
                <div class="home-banner-box">
                    <a href="#">
                        <img
                            src="//cdn.cnbj1.fds.api.mi-img.com/mi-mall/cffc127a4f2aeafbd15710702e335927.png?thumb=1&w=2023&h=198&f=webp&q=90"
                            alt="小米618大促"
                        />
                    </a>
                </div>
            </div>

            <!-- 手机商品区块 -->
            <div class="home-brick-box xm-plain-box">
                <div class="box-hd clearfix">
                    <h2 class="title">手机</h2>
                    <div class="more">
                        <a href="#">查看更多 <i>›</i></a>
                    </div>
                </div>
                <div class="box-bd">
                    <div class="row">
                        <div class="span4">
                            <ul class="brick-promo-list">
                                <li class="brick-item-l">
                                    <a href="#">
                                        <img src="/images/fb0f550c36d089d58ad7708ad6d07330.webp" alt="小米新品" />
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div class="span16">
                            <ul class="brick-list">
                                <!-- <li class="brick-item" v-for="prod in phoneGoods" :key="prod.id">
                                    <router-link :to="`/goods/${prod.id}`">
                                        <div class="figure-img">
                                            <img :src="prod.image || 'https://picsum.photos/id/1/160/160'" alt="" />
                                        </div>
                                        <h3 class="title">{{ prod.name }}</h3>
                                        <p class="desc">{{ prod.description }}</p>
                                        <p class="price">
                                            ¥{{ (prod.price ?? prod.versions?.[0]?.price) || 0 }}
                                            <del
                                                v-if="
                                                    (prod.originalPrice || prod.versions?.[0]?.originalPrice || 0) >
                                                    (prod.price || prod.versions?.[0]?.price || 0)
                                                "
                                            >
                                                ¥{{ prod.originalPrice ?? prod.versions?.[0]?.originalPrice }}
                                            </del>
                                        </p>
                                    </router-link>
                                </li>-->
                                <BrickGoods v-for="prod in phoneGoods" :key="prod.id" :prod="prod" />
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 智能穿戴 -->
            <div class="home-brick-box xm-plain-box">
                <div class="box-hd clearfix">
                    <h2 class="title">智能穿戴</h2>
                    <div class="more">
                        <a href="#">查看更多 <i>›</i></a>
                    </div>
                </div>
                <div class="box-bd">
                    <div class="row">
                        <div class="span4">
                            <ul class="brick-promo-list">
                                <li class="brick-item-l">
                                    <a href="#">
                                        <img src="/images/fb0f550c36d089d58ad7708ad6d07330.webp" alt="小米新品" />
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div class="span16">
                            <ul class="brick-list">
                                <!-- <li class="brick-item" v-for="prod in wearGoods" :key="prod.id">
                                    <router-link :to="`/goods/${prod.id}`">
                                        <div class="figure-img">
                                            <img :src="prod.image || 'https://picsum.photos/id/1/160/160'" alt="" />
                                        </div>
                                        <h3 class="title">{{ prod.name }}</h3>
                                        <p class="desc">{{ prod.description }}</p>
                                        <p class="price">
                                            ¥{{ prod.price }}
                                            <del v-if="prod.originalPrice > prod.price">¥{{ prod.originalPrice }}</del>
                                        </p>
                                    </router-link>
                                </li> -->
                                <BrickGoods v-for="prod in wearGoods" :key="prod.id" :prod="prod" />
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 电脑办公 -->
            <div class="home-brick-box xm-plain-box">
                <div class="box-hd clearfix">
                    <h2 class="title">电脑办公</h2>
                    <div class="more">
                        <a href="#">查看更多 <i>›</i></a>
                    </div>
                </div>
                <div class="box-bd">
                    <div class="row">
                        <div class="span4">
                            <ul class="brick-promo-list">
                                <li class="brick-item-l">
                                    <a href="#">
                                        <img src="/images/fb0f550c36d089d58ad7708ad6d07330.webp" alt="小米新品" />
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div class="span16">
                            <ul class="brick-list">
                                <!-- <li class="brick-item" v-for="prod in pcGoods" :key="prod.id">
                                    <router-link :to="`/goods/${prod.id}`">
                                        <div class="figure-img">
                                            <img :src="prod.image || 'https://picsum.photos/id/1/160/160'" alt="" />
                                        </div>
                                        <h3 class="title">{{ prod.name }}</h3>
                                        <p class="desc">{{ prod.description }}</p>
                                        <p class="price">
                                            ¥{{ prod.price }}
                                            <del v-if="prod.originalPrice > prod.price">¥{{ prod.originalPrice }}</del>
                                        </p>
                                    </router-link>
                                </li> -->
                                <BrickGoods v-for="prod in pcGoods" :key="prod.id" :prod="prod" />
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 数码配件 -->
            <div class="home-brick-box xm-plain-box">
                <div class="box-hd clearfix">
                    <h2 class="title">数码配件</h2>
                    <div class="more">
                        <a href="#">查看更多 <i>›</i></a>
                    </div>
                </div>
                <div class="box-bd">
                    <div class="row">
                        <div class="span4">
                            <ul class="brick-promo-list">
                                <li class="brick-item-l">
                                    <a href="#">
                                        <img src="/images/fb0f550c36d089d58ad7708ad6d07330.webp" alt="小米新品" />
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div class="span16">
                            <ul class="brick-list">
                                <!-- <li class="brick-item" v-for="prod in accessoryGoods" :key="prod.id">
                                    <router-link :to="`/goods/${prod.id}`">
                                        <div class="figure-img">
                                            <img :src="prod.image || 'https://picsum.photos/id/1/160/160'" alt="" />
                                        </div>
                                        <h3 class="title">{{ prod.name }}</h3>
                                        <p class="desc">{{ prod.description }}</p>
                                        <p class="price">
                                            ¥{{ prod.price }}
                                            <del v-if="prod.originalPrice > prod.price">¥{{ prod.originalPrice }}</del>
                                        </p>
                                    </router-link>
                                </li> -->
                                <BrickGoods v-for="prod in accessoryGoods" :key="prod.id" :prod="prod" />
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 家用电器 -->
            <div class="home-brick-box xm-plain-box">
                <div class="box-hd clearfix">
                    <h2 class="title">家用电器</h2>
                    <div class="more">
                        <a href="#">查看更多 <i>›</i></a>
                    </div>
                </div>
                <div class="box-bd">
                    <div class="row">
                        <div class="span4">
                            <ul class="brick-promo-list">
                                <li class="brick-item-l">
                                    <a href="#">
                                        <img src="/images/fb0f550c36d089d58ad7708ad6d07330.webp" alt="小米新品" />
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div class="span16">
                            <ul class="brick-list">
                                <!-- <li class="brick-item" v-for="prod in homeGoods" :key="prod.id">
                                    <router-link :to="`/goods/${prod.id}`">
                                        <div class="figure-img">
                                            <img :src="prod.image || 'https://picsum.photos/id/1/160/160'" alt="" />
                                        </div>
                                        <h3 class="title">{{ prod.name }}</h3>
                                        <p class="desc">{{ prod.description }}</p>
                                        <p class="price">
                                            ¥{{ prod.price }}
                                            <del v-if="prod.originalPrice > prod.price">¥{{ prod.originalPrice }}</del>
                                        </p>
                                    </router-link>
                                </li> -->
                                <BrickGoods v-for="prod in homeGoods" :key="prod.id" :prod="prod" />
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 服饰鞋包 -->
            <div class="home-brick-box xm-plain-box">
                <div class="box-hd clearfix">
                    <h2 class="title">服饰鞋包</h2>
                    <div class="more">
                        <a href="#">查看更多 <i>›</i></a>
                    </div>
                </div>
                <div class="box-bd">
                    <div class="row">
                        <div class="span4">
                            <ul class="brick-promo-list">
                                <li class="brick-item-l">
                                    <a href="#">
                                        <img src="/images/fb0f550c36d089d58ad7708ad6d07330.webp" alt="小米新品" />
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div class="span16">
                            <ul class="brick-list">
                                <!-- <li class="brick-item" v-for="prod in clothesGoods" :key="prod.id">
                                    <router-link :to="`/goods/${prod.id}`">
                                        <div class="figure-img">
                                            <img :src="prod.image || 'https://picsum.photos/id/1/160/160'" alt="" />
                                        </div>
                                        <h3 class="title">{{ prod.name }}</h3>
                                        <p class="desc">{{ prod.description }}</p>
                                        <p class="price">
                                            ¥{{ prod.price }}
                                            <del v-if="prod.originalPrice > prod.price">¥{{ prod.originalPrice }}</del>
                                        </p>
                                    </router-link>
                                </li> -->
                                <BrickGoods v-for="prod in clothesGoods" :key="prod.id" :prod="prod" />
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import request from '../api/request'
import { getProducts } from '@/api/productApi'
import BrickGoods from '@/components/BrickGoods.vue'

//轮播
const currentIndex = ref(0)
const swiperList = ref([1, 2, 3, 4])
let timer = ref(null)

function nextSlide() {
    currentIndex.value = (currentIndex.value + 1) % swiperList.value.length
}
function prevSlide() {
    currentIndex.value = (currentIndex.value - 1 + swiperList.value.length) % swiperList.value.length
}
function autoPlay() {
    timer.value = setInterval(nextSlide, 4000)
}
function stopPlay() {
    clearInterval(timer.value)
}

//商品数据
const phoneGoods = ref([])
const wearGoods = ref([])
const pcGoods = ref([])
const accessoryGoods = ref([])
const homeGoods = ref([])
const clothesGoods = ref([])

// async function loadAllGoods() {
//     try {
//         const all = await request('/products')
//         phoneGoods.value = all.filter((i) => i.category === '手机数码')
//         wearGoods.value = all.filter((i) => i.category === '智能穿戴')
//         pcGoods.value = all.filter((i) => i.category === '电脑办公')
//         accessoryGoods.value = all.filter((i) => i.category === '数码配件')
//         homeGoods.value = all.filter((i) => i.category === '家用电器')
//         clothesGoods.value = all.filter((i) => i.category === '服饰鞋包')
//     } catch (_err) {
//         console.error('加载商品失败，请确认json‑server启动')
//     }
// }
async function loadAllGoods() {
    try {
        const all = await getProducts()
        phoneGoods.value = all.filter((i) => i.category === '手机数码')
        wearGoods.value = all.filter((i) => i.category === '智能穿戴')
        pcGoods.value = all.filter((i) => i.category === '电脑办公')
        accessoryGoods.value = all.filter((i) => i.category === '数码配件')
        homeGoods.value = all.filter((i) => i.category === '家用电器')
        clothesGoods.value = all.filter((i) => i.category === '服饰鞋包')
    } catch (_err) {
        // 错误已由拦截器处理
        console.error('加载商品失败')
    }
}
onMounted(() => {
    autoPlay()
    loadAllGoods()
})
onUnmounted(() => {
    stopPlay()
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

.home-hero {
    background: #fff;
    margin-bottom: 20px;
}
.hero-flex {
    display: flex;
    gap: 0;
    position: relative;
}
.site-category {
    width: 234px;
    height: 460px;
    background: rgba(0, 0, 0, 0.6);
    position: relative;
    z-index: 10;
    flex-shrink: 0;
}
.site-category-list {
    padding: 20px 0;
}
.category-item .title {
    display: block;
    height: 42px;
    line-height: 42px;
    padding-left: 30px;
    color: #fff;
    font-size: 14px;
    position: relative;
}
.category-item .title:hover {
    background: #ff6700;
}
.category-item .title em {
    position: absolute;
    right: 20px;
    top: 0;
    font-style: normal;
    font-size: 16px;
}
.hero-swiper {
    flex: 1;
    height: 460px;
    overflow: hidden;
    position: relative;
}
.swiper-wrap {
    width: 100%;
    height: 100%;
    display: flex;
    transition: transform 0.6s ease;
}
.swiper-item {
    width: 100%;
    height: 460px;
    flex-shrink: 0;
}
.swiper-item img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.swiper-arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 40px;
    height: 70px;
    background: rgba(0, 0, 0, 0.2);
    color: #fff;
    font-size: 28px;
    text-align: center;
    line-height: 70px;
    cursor: pointer;
    z-index: 5;
    user-select: none;
}
.swiper-arrow:hover {
    background: rgba(0, 0, 0, 0.4);
}
.arrow-left {
    left: 0;
}
.arrow-right {
    right: 0;
}
.swiper-dots {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 10px;
    z-index: 5;
}
.dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.5);
    cursor: pointer;
}
.dot.active {
    background: #ff6700;
}

.home-channel {
    height: 170px;
    margin-top: 14px;
    display: flex;
}
.channel-list {
    width: 234px;
    display: flex;
    flex-wrap: wrap;
    padding: 3px;
    background: #5f5750;
}
.channel-list li {
    width: 76px;
    height: 82px;
    text-align: center;
    list-style: none;
}
.channel-list li a {
    display: block;
    padding-top: 18px;
    color: #ccc9c7;
    font-size: 12px;
}
.channel-list li a:hover {
    color: #fff;
}
.promo-list {
    flex: 1;
    display: flex;
    gap: 14px;
    margin-left: 14px;
}
.promo-list li {
    width: 316px;
    height: 170px;
    background: #fff;
    overflow: hidden;
    list-style: none;
}
.promo-list li img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.2s;
}
.promo-list li img:hover {
    transform: scale(1);
}
.home-banner-box {
    margin: 22px 0;
}
.home-banner-box img {
    width: 100%;
    height: auto;
    display: block;
}

/* 商品板块样式 */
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
.box-hd .more {
    float: right;
    line-height: 58px;
    font-size: 16px;
}
.box-hd .more a {
    color: #424242;
}
.box-hd .more a:hover {
    color: #ff6700;
}
.box-hd .more i {
    display: inline-block;
    width: 12px;
    height: 12px;
    background: #b0b0b0;
    color: #fff;
    border-radius: 50%;
    text-align: center;
    line-height: 12px;
    font-size: 12px;
    font-style: normal;
    margin-left: 8px;
}
.row {
    display: flex;
    align-items: flex-start;
    margin-left: -14px;
}
.span4 {
    width: 234px;
    margin-left: 14px;
}
.span16 {
    width: calc(100% - 234px);
    margin-left: 14px;
}
.brick-promo-list .brick-item-l {
    width: 234px;
}
.brick-promo-list .brick-item-l img {
    width: 100%;
    height: auto;
    display: block;
}
.brick-list {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    margin: 0;
    padding: 0;
}
.brick-item {
    background: #fff;
    text-align: center;
    padding: 20px 0;
    min-height: 300px;
    transition: all 0.2s;
}
.brick-item:hover {
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
}
.figure-img img {
    width: 160px;
    height: 160px;
    object-fit: contain;
    margin: 0 auto;
    display: block;
}
.brick-item .title {
    font-size: 14px;
    font-weight: 400;
    margin: 0 0 5px;
    color: #333;
}
.brick-item .desc {
    color: #b0b0b0;
    font-size: 12px;
    margin: 5px 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.brick-item .price {
    color: #ff6700;
    font-size: 14px;
    margin-top: 10px;
}
.brick-item .price del {
    color: #b0b0b0;
    margin-left: 8px;
    font-size: 12px;
}
</style>
