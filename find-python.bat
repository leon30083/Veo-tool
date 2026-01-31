@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: ========================================
:: Python 自动检测脚本
:: ========================================
:: 用途：自动查找系统中的 Python 安装
:: 输出：设置 PYTHON_CMD 环境变量
:: ========================================

cls
echo ========================================
echo   Python 自动检测工具
echo ========================================
echo.

set "PYTHON_CMD="

:: ========================================
:: 方法 1: 使用 py launcher (推荐)
:: ========================================
echo [1/4] 检查 py launcher...
where py >nul 2>&1
if not errorlevel 1 (
    echo [✓] 发现 py launcher
    for /f "tokens=*" %%i in ('py -0p 2^>nul ^| findstr /i "recommended"') do (
        set "PYTHON_CMD=%%i"
        set "PYTHON_CMD=!PYTHON_CMD:* - =!"
    )
    if not "!PYTHON_CMD!"=="" goto :found
)

:: ========================================
:: 方法 2: 搜索用户目录
:: ========================================
echo [2/4] 搜索用户目录 Python...
for /d %%d in ("%LOCALAPPDATA%\Programs\Python\Python*") do (
    if exist "%%d\python.exe" (
        set "PYTHON_CMD=%%d\python.exe"
        goto :found
    )
)

:: ========================================
:: 方法 3: 搜索 C 盘根目录
:: ========================================
echo [3/4] 搜索 C 盘 Python...
for /d %%d in (C:\Python3*) do (
    if exist "%%d\python.exe" (
        set "PYTHON_CMD=%%d\python.exe"
        goto :found
    )
)

:: ========================================
:: 方法 4: 搜索 Program Files
:: ========================================
echo [4/4] 搜索 Program Files...
for /d %%d in ("C:\Program Files\Python*") do (
    if exist "%%d\python.exe" (
        set "PYTHON_CMD=%%d\python.exe"
        goto :found
    )
)

:: ========================================
:: 未找到
:: ========================================
echo.
echo [✗] 未找到 Python 安装
echo.
echo 请安装 Python: https://www.python.org/downloads/
echo 安装时勾选 "Add Python to PATH"
echo.
pause
exit /b 1

:: ========================================
:: 找到 Python
:: ========================================
:found
echo.
echo ========================================
echo   ✓ 找到 Python
echo ========================================
echo.
echo 路径: !PYTHON_CMD!

:: 获取版本
for /f "tokens=*" %%v in ('"!PYTHON_CMD!" --version 2^>^&1') do set "PY_VERSION=%%v"
echo 版本: !PY_VERSION!
echo.

:: 验证 pip
"!PYTHON_CMD!" -m pip --version >nul 2>&1
if errorlevel 1 (
    echo [警告] pip 未安装或不可用
) else (
    echo [✓] pip 可用
)

echo.
echo ========================================
echo.
echo 使用方法:
echo   在脚本中引用: !PYTHON_CMD!
echo.
echo 示例:
echo   "!PYTHON_CMD!" -m pip install -r requirements.txt
echo   "!PYTHON_CMD!" -m uvicorn app.main:app --reload
echo.
echo ========================================

:: 保存到临时文件供其他脚本使用
echo !PYTHON_CMD! > "%TEMP%\veo-python-path.txt"

echo.
echo [提示] Python 路径已保存到: %TEMP%\veo-python-path.txt
echo.

pause
