@echo off
chcp 65001 >nul
title 八字排盘 - 分享
cd /d "%~dp0"

where ssh >nul 2>nul
if errorlevel 1 (
  echo [x] 找不到 ssh 命令。请打开"设置 - 应用 - 可选功能"，安装 OpenSSH 客户端。
  pause
  exit /b 1
)

echo [1/2] 启动本地服务 http://127.0.0.1:8000
start "bazi-server" /min cmd /c "python serve.py 8000"
ping -n 3 127.0.0.1 >nul

echo.
echo [2/2] 建立公网隧道 —— 这个窗口不要关，关了链接立刻失效
echo.
echo   * 下面会出现一个 https://xxxx.run.pinggy-free.link 的链接，把它发给朋友
echo   * 朋友第一次打开会看到一个提示页，点 "Continue" 就能进
echo   * 免费隧道只能用 60 分钟，超时后重新双击本文件，会得到一个新链接
echo.
ssh -p 443 -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL -R0:localhost:8000 a.pinggy.io

echo.
taskkill /FI "WINDOWTITLE eq bazi-server" /T /F >nul 2>nul
echo 隧道已断开，本地服务已关闭。按任意键退出。
pause >nul
