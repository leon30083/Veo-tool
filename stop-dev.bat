@echo off
chcp 65001 >nul

:: ========================================
:: Veo-tool 开发环境停止工具
:: ========================================
:: 用途：一键停止前端和后端服务
:: 作者：Veo-tool 项目
:: ========================================

set "BACKEND_PORT=8000"
set "FRONTEND_PORT=3000"

cls
echo ========================================
echo   Veo-tool 开发环境停止工具
echo ========================================
echo.

echo 正在查找运行中的服务...
echo.

:: ========================================
:: 停止后端服务 (端口 8000)
:: ========================================
set "BACKEND_FOUND=0"
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%BACKEND_PORT%" ^| findstr "LISTENING"') do (
    echo 发现后端服务 (PID: %%a, 端口 %BACKEND_PORT%)
    taskkill /F /PID %%a >nul 2>&1
    if errorlevel 1 (
        echo [✗] 无法终止进程 %%a (可能已停止)
    ) else (
        echo [✓] 后端服务已停止
        set "BACKEND_FOUND=1"
    )
)

if %BACKEND_FOUND%==0 (
    echo [提示] 未发现后端服务 (端口 %BACKEND_PORT%)
)
echo.

:: ========================================
:: 停止前端服务 (端口 3000)
:: ========================================
set "FRONTEND_FOUND=0"
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%FRONTEND_PORT%" ^| findstr "LISTENING"') do (
    echo 发现前端服务 (PID: %%a, 端口 %FRONTEND_PORT%)
    taskkill /F /PID %%a >nul 2>&1
    if errorlevel 1 (
        echo [✗] 无法终止进程 %%a (可能已停止)
    ) else (
        echo [✓] 前端服务已停止
        set "FRONTEND_FOUND=1"
    )
)

if %FRONTEND_FOUND%==0 (
    echo [提示] 未发现前端服务 (端口 %FRONTEND_PORT%)
)
echo.

:: ========================================
:: 额外清理：关闭可能残留的窗口
:: ========================================
echo 正在清理残留窗口...
taskkill /FI "WINDOWTITLE eq Veo-tool*" /F >nul 2>&1
echo [✓] 窗口清理完成
echo.

:: ========================================
:: 完成
:: ========================================
echo ========================================
echo   ✓ 开发环境已停止
echo ========================================
echo.
echo 所有服务已关闭。运行 start-dev.bat 重新启动。
echo.

pause
