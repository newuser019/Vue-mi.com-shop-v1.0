<template>
  <div class="fixed-sidebar">
    <div v-show="userStore.loginStatus === '1'" class="sidebar-item" @click="handleLogout">
      <span class="mi-icon">🚪</span>
      <span>退出登录</span>
    </div>
    <div class="sidebar-item" @click="tip('小米商城APP即将上线，敬请期待')">
      <span class="mi-icon">📱</span>
      <span>手机APP</span>
    </div>
    <div class="sidebar-item" @click="tip('个人中心功能开发中')">
      <span class="mi-icon">👤</span>
      <span>个人中心</span>
    </div>
    <div class="sidebar-item" @click="tip('售后服务请联系客服950816')">
      <span class="mi-icon">🛠️</span>
      <span>售后服务</span>
    </div>
    <div class="sidebar-item" @click="tip('在线客服：950816 / 950818  8:00‑18:00')">
      <span class="mi-icon">💬</span>
      <span>人工客服</span>
    </div>
    <div class="sidebar-item" @click="goCart">
      <span class="mi-icon">🛒</span>
      <span>购物车</span>
    </div>
    <div class="sidebar-item go-top" @click="scrollToTop">
      <span class="mi-icon">↑</span>
      <span>回顶部</span>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/useUser'

const router = useRouter()
const userStore = useUserStore()

function tip(msg) {
  alert(msg)
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function goCart() {
  if (userStore.loginStatus !== '1') {
    alert('请先登录后再查看购物车')
    router.push('/login')
  } else {
    router.push('/cart')
  }
}

function handleLogout() {
  if (confirm('确定退出当前账号？')) {
    userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
/* 根元素！！不要加 :deep() */
.fixed-sidebar {
  position: fixed;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1000;
  width: 56px;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 内部子class才用 :deep() */
:deep(.sidebar-item) {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 0;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid #f0f0f0;
  color: #757575;
  font-size: 12px;
  text-align: center;
}

:deep(.sidebar-item:last-child) {
  border-bottom: none;
}

:deep(.sidebar-item:hover) {
  background: #ff6700;
  color: #fff;
}

:deep(.sidebar-item .mi-icon) {
  font-size: 22px;
  margin-bottom: 4px;
  display: inline-block;
  font-style: normal;
}

:deep(.go-top) {
  border-top: 1px solid #f0f0f0;
}

html {
  scroll-behavior: smooth;
}
</style>
