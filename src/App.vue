<template>
    <div>
        <template v-if="!$route.meta.hideLayout">
            <HeaderPublic ref="headerRef" />
        </template>
        <router-view></router-view>
        <template v-if="!$route.meta.hideLayout">
            <FooterPublic />
            <SiderBar />
        </template>
    </div>
</template>

<script setup>
import HeaderPublic from './components/HeaderPublic.vue'
import FooterPublic from './components/FooterPublic.vue'
import SiderBar from './components/SiderBar.vue'
</script>

<style>
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}
a {
    text-decoration: none;
    color: #333;
}
ul li {
    list-style: none;
}
</style>
