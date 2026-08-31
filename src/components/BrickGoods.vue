<!-- src/components/BrickGoods.vue -->
<template>
    <li class="brick-item">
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
    </li>
</template>

<script setup>
defineProps({
    prod: {
        type: Object,
        required: true,
    },
})
</script>

<style scoped>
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
