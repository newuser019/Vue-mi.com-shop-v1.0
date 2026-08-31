<!-- layouts/Layout.vue -->
<template>
    <!-- 公共头部 -->
    <HeaderPublic />
    <!-- 页面主体，插槽，子页面内容渲染在这里 -->
    <main class="layout-main">
        <router-view></router-view>
    </main>
    <!-- 侧边固定栏 -->
    <SiderBar />
    <!-- 公共底部 -->
    <FooterPublic />
</template>

<script setup>
import HeaderPublic from '@/components/HeaderPublic.vue'
import FooterPublic from '@/components/FooterPublic.vue'
import SiderBar from '@/components/SiderBar.vue'
</script>

<style>
.layout-main {
    min-height: calc(100vh - 340px);
}
</style>
