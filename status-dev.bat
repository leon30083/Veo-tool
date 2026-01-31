@echo off
chcp 65001 >nul

:: ========================================
:: Veo-tool 开发环境状态检查工具
:: ========================================
:: 用途：检查前端和后端服务运行状态
:: 作者：Veo-tool 项目
:: ========================================

set "BACKEND_PORT=8000"
set "FRONTEND_PORT=3000"

cls
echo ========================================
echo   Veo-tool 服务状态检查
echo ========================================
echo.

:: ========================================
:: 检查后端服务
:: ========================================
echo [后端服务] FastAPI
echo ----------------------------------------
netstat -ano | findstr ":%BACKEND_PORT%" | findstr "LISTENING" >nul
if errorlevel 1 (
    echo 状态: [未运行]
    echo 端口: %BACKEND_PORT%
    echo 地址: http://localhost:%BACKEND_PORT%/
    echo.
    echo [提示] 运行 start-dev.bat 启动服务
) else (
    echo 状态: [运行中] ✓
    echo 端口: %BACKEND_PORT%
    echo 地址: http://localhost:%BACKEND_PORT%/
    echo 文档: http://localhost:%BACKEND_PORT%/docs

    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%BACKEND_PORT%" ^| findstr "LISTENING"') do (
        echo PID:  %%a
    )
)
echo.

:: ========================================
:: 检查前端服务
:: ========================================
echo [前端服务] Next.js
echo ----------------------------------------
netstat -ano | findstr ":%FRONTEND_PORT%" | findstr "LISTENING" >nul
if errorlevel 1 (
    echo 状态: [未运行]
    echo 端口: %FRONTEND_PORT%
    echo 地址: http://localhost:%FRONTEND_PORT%/
    echo.
    echo [提示] 运行 start-dev.bat 启动服务
) else (
    echo 状态: [运行中] ✓
    echo 端口: %FRONTEND_PORT%
    echo 地址: http://localhost:%FRONTEND_PORT%/

    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%FRONTEND_PORT%" ^| findstr "LISTENING"') do (
        echo PID:  %%a
    )
)
echo.

:: ========================================
:: 快速操作菜单
:: ========================================
echo ========================================
echo 快速操作:
echo ========================================
echo [1] 运行 start-dev.bat  - 启动所有服务
echo [2] 运行 stop-dev.bat   - 停止所有服务
echo [3] 按 Ctrl+C 退出
echo ========================================
echo.

pause
