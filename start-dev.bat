@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: ========================================
:: Veo-tool 开发环境启动工具
:: ========================================
:: 用途：一键启动前端 (Next.js) 和后端 (FastAPI)
:: 作者：Veo-tool 项目
:: ========================================

:: 配置
set "BACKEND_PORT=8000"
set "FRONTEND_PORT=3000"
set "BROWSER_URL=http://localhost:%FRONTEND_PORT%/"

:: ========================================
:: 1. 欢迎信息
:: ========================================
cls
echo ========================================
echo   Veo-tool 开发环境启动工具
echo ========================================
echo   AI 辅助视频生成工作流
echo ========================================
echo.

:: ========================================
:: 2. 环境检查
:: ========================================
echo [1/6] 检查环境...
echo.

:: 检查 Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Node.js
    echo 请先安装 Node.js: https://nodejs.org/
    echo.
    pause
    exit /b 1
)
echo [✓] Node.js 已安装

:: 检查 Python - 自动检测
set "PYTHON_CMD="

:: 方法 1: 使用 py launcher
where py >nul 2>&1
if not errorlevel 1 (
    for /f "tokens=*" %%i in ('py -0p 2^>nul ^| findstr /i "recommended"') do (
        set "PYTHON_CMD=%%i"
        set "PYTHON_CMD=!PYTHON_CMD:* - =!"
    )
)

:: 方法 2: 搜索用户目录
if "!PYTHON_CMD!"=="" (
    for /d %%d in ("%LOCALAPPDATA%\Programs\Python\Python*") do (
        if exist "%%d\python.exe" (
            set "PYTHON_CMD=%%d\python.exe"
            goto :python_found
        )
    )
)

:: 方法 3: 搜索 C 盘
if "!PYTHON_CMD!"=="" (
    for /d %%d in (C:\Python3*) do (
        if exist "%%d\python.exe" (
            set "PYTHON_CMD=%%d\python.exe"
            goto :python_found
        )
    )
)

:python_found
if "!PYTHON_CMD!"=="" (
    echo [错误] 未找到 Python
    echo.
    echo 提示: 运行 find-python.bat 查看详细检测信息
    echo.
    pause
    exit /b 1
)

:: 验证 Python 可执行
"!PYTHON_CMD!" --version >nul 2>&1
if errorlevel 1 (
    echo [错误] Python 无法执行: !PYTHON_CMD!
    echo.
    echo 提示: 运行 find-python.bat 查看详细检测信息
    echo.
    pause
    exit /b 1
)
echo [✓] Python 已安装

:: 检查 uvicorn
!PYTHON_CMD! -c "import uvicorn" >nul 2>&1
if errorlevel 1 (
    echo [警告] 未找到 uvicorn
    echo 正在安装 FastAPI 依赖...
    cd services\backend
    !PYTHON_CMD! -m pip install -r requirements.txt >nul 2>&1
    cd ..\..
    echo [✓] uvicorn 已安装
) else (
    echo [✓] uvicorn 已安装
)

:: 检查 .env 文件
if not exist "services\backend\.env" (
    if exist ".env.example" (
        echo [警告] 未找到 .env 文件
        echo 正在从 .env.example 复制...
        copy ".env.example" "services\backend\.env" >nul
        echo [✓] 已创建 .env 文件
        echo [提示] 请编辑 services\backend\.env 并填写 API Key
        echo.
    ) else (
        echo [错误] 未找到 .env 文件和 .env.example
        echo 请创建 services\backend\.env 文件并填写配置
        echo.
        pause
        exit /b 1
    )
) else (
    echo [✓] .env 文件存在
)
echo.

:: ========================================
:: 3. 端口检查与清理
:: ========================================
echo [2/6] 检查端口占用...
echo.

:: 检查后端端口 8000
netstat -ano | findstr ":%BACKEND_PORT%" | findstr "LISTENING" >nul
if not errorlevel 1 (
    echo [警告] 端口 %BACKEND_PORT% 已被占用 (后端)
    set /p "KILL=是否终止占用端口的进程? (Y/N): "
    if /i "!KILL!"=="Y" (
        for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%BACKEND_PORT%" ^| findstr "LISTENING"') do (
            echo 终止进程 %%a...
            taskkill /F /PID %%a >nul 2>&1
        )
        timeout /t 2 /nobreak >nul
        echo [✓] 端口 %BACKEND_PORT% 已清理
    ) else (
        echo [提示] 跳过端口清理，可能启动失败
    )
) else (
    echo [✓] 端口 %BACKEND_PORT% 可用 (后端)
)
echo.

:: 检查前端端口 3000
netstat -ano | findstr ":%FRONTEND_PORT%" | findstr "LISTENING" >nul
if not errorlevel 1 (
    echo [警告] 端口 %FRONTEND_PORT% 已被占用 (前端)
    set /p "KILL=是否终止占用端口的进程? (Y/N): "
    if /i "!KILL!"=="Y" (
        for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%FRONTEND_PORT%" ^| findstr "LISTENING"') do (
            echo 终止进程 %%a...
            taskkill /F /PID %%a >nul 2>&1
        )
        timeout /t 2 /nobreak >nul
        echo [✓] 端口 %FRONTEND_PORT% 已清理
    ) else (
        echo [提示] 跳过端口清理，可能启动失败
    )
) else (
    echo [✓] 端口 %FRONTEND_PORT% 可用 (前端)
)
echo.

:: ========================================
:: 4. 启动后端服务
:: ========================================
echo [3/6] 启动后端服务 (FastAPI)...
cd services\backend
echo @echo off > start-backend.bat
echo chcp 65001 ^>nul >> start-backend.bat
echo echo 正在启动后端服务... >> start-backend.bat
echo echo. >> start-backend.bat
echo !PYTHON_CMD! -m uvicorn app.main:app --reload --port %BACKEND_PORT% >> start-backend.bat
start "Veo-tool Backend" cmd /k start-backend.bat
cd ..\..
echo [✓] 后端启动中...
echo.

:: ========================================
:: 5. 启动前端服务
:: ========================================
echo [4/6] 启动前端服务 (Next.js)...
cd apps\web
start "Veo-tool Frontend" cmd /k "echo 正在启动前端服务... && echo. && npm run dev && echo. && echo 前端服务已停止"
cd ..\..
echo [✓] 前端启动中...
echo.

:: ========================================
:: 6. 等待服务启动
:: ========================================
echo [5/6] 等待服务启动...
echo [提示] 首次启动可能需要 10-30 秒...
echo.

:: 等待后端启动
set /a "WAIT_COUNT=0"
:wait_backend
set /a "WAIT_COUNT+=1"
netstat -ano | findstr ":%BACKEND_PORT%" | findstr "LISTENING" >nul
if errorlevel 1 (
    if !WAIT_COUNT! lss 30 (
        timeout /t 1 /nobreak >nul
        goto wait_backend
    )
    echo [警告] 后端服务启动超时
) else (
    echo [✓] 后端服务已就绪 (端口 %BACKEND_PORT%)
)

:: 等待前端启动
set /a "WAIT_COUNT=0"
:wait_frontend
set /a "WAIT_COUNT+=1"
netstat -ano | findstr ":%FRONTEND_PORT%" | findstr "LISTENING" >nul
if errorlevel 1 (
    if !WAIT_COUNT! lss 30 (
        timeout /t 1 /nobreak >nul
        goto wait_frontend
    )
    echo [警告] 前端服务启动超时
) else (
    echo [✓] 前端服务已就绪 (端口 %FRONTEND_PORT%)
)
echo.

:: ========================================
:: 7. 打开浏览器
:: ========================================
echo [6/6] 正在打开浏览器...
start "" "%BROWSER_URL%"
echo [✓] 浏览器已打开
echo.

:: ========================================
:: 8. 完成提示
:: ========================================
echo ========================================
echo   ✓ 开发环境已启动
echo ========================================
echo.
echo 📍 服务地址:
echo    • 后端 API:  http://localhost:%BACKEND_PORT%/
echo    • 前端页面:  http://localhost:%FRONTEND_PORT%/
echo    • API 文档:  http://localhost:%BACKEND_PORT%/docs
echo.
echo 📄 主要页面:
echo    • 首页:        http://localhost:%FRONTEND_PORT%/
echo    • VEO 工作流:  http://localhost:%FRONTEND_PORT%/veo
echo    • 设置:        http://localhost:%FRONTEND_PORT%/settings
echo.
echo 💡 提示:
echo    • 运行 stop-dev.bat 停止所有服务
echo    • 查看服务窗口了解实时日志
echo    • 修改代码后服务会自动重新加载
echo ========================================
echo.

pause
