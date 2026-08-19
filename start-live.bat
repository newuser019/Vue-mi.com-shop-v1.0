@echo off
chcp 65001 >nul
echo ======================================
echo  启动 json‑server 后端接口服务 :3000
echo ======================================
start cmd /k "json-server --watch db.json --static ./images -p 3000"

ping -n 3 127.0.0.1 >nul

echo ======================================
echo  启动 Vite‑Vue3前端开发服务
echo ======================================
start cmd /k "npm run dev"

echo.
echo ⚠️ Vite端口如被占用会自动切换，请复制Vite窗口输出链接手动打开浏览器！
echo.
pause