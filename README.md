```sh
# Vue‑mi.com‑shop‑v1.0
基于 Vue3 + Vite 复刻小米商城PC前台电商项目，模拟电商完整购物业务流程。

## 🛠 技术栈
- 框架：Vue3 + Vite
- 状态管理：Pinia
- 路由：Vue‑Router
- 请求：Axios
- Mock接口：json‑server
- 样式：CSS3、Flex、Grid布局

## ✨项目功能
1. 公共组件封装：头部导航、页脚、侧边栏布局组件复用
2. 页面模块：首页、商品详情、购物车、登录注册
3. 路由守卫鉴权：未登录拦截购物车页面，记录访问路径，登录后自动回跳
4. Pinia全局状态：管理用户信息、购物车角标跨组件共享
5. 商品业务：多规格商品渲染、规格选择加入购物车
6. 购物车完整逻辑：数量调整、批量删除、实时价格计算、同款商品合并
7. Mock服务：json‑server提供模拟后端接口，bat脚本一键启动mock服务

## 📦项目运行
```bash
# 安装依赖
pnpm install

# 启动 vite开发服务
pnpm dev

# 一键启动 json‑server mock服务
start‑live.bat
```
