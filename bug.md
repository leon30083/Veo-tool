# Bug 记录

## start-dev.bat 后端启动失败

**日期**: 2025-01-31
**状态**: 待修复

### 问题描述

`start-dev.bat` 脚本无法正确启动后端服务。后端窗口打开后立即报错退出。

### 错误信息

```
'\"C:\Users\leon3\AppData\Local\Programs\Python\Python310\python.exe\"' 不是内部或外部命令，也不是可运行的程序或批处理文件。
```

### 根本原因

批处理脚本在 `start "..." cmd /k "..."` 命令中传递带空格的路径时，引号嵌套导致路径被破坏。

**问题代码**:
```batch
start "Veo-tool Backend" cmd /k "echo 正在启动后端服务... && echo. && %PYTHON_CMD% -m uvicorn app.main:app --reload --port %BACKEND_PORT% && echo. && echo 后端服务已停止"
```

当 `%PYTHON_CMD%` 包含带空格的路径时，引号会错误嵌套。

### 环境信息

- 操作系统: Windows 10
- Python: `C:\Users\leon3\AppData\Local\Programs\Python\Python310\python.exe`
- Node.js: 已安装

### 临时解决方案

**手动启动后端**:
```cmd
cd E:\User\GitHub\Veo-tool\services\backend
C:\Users\leon3\AppData\Local\Programs\Python\Python310\python.exe -m uvicorn app.main:app --reload --port 8000
```

### 修复方案

#### 方案 1: 使用临时启动脚本 (当前实现)

在 `services/backend` 目录创建临时 `start-backend.bat`:
```batch
echo @echo off > start-backend.bat
echo chcp 65001 ^>nul >> start-backend.bat
echo echo 正在启动后端服务... >> start-backend.bat
echo echo. >> start-backend.bat
echo !PYTHON_CMD! -m uvicorn app.main:app --reload --port %BACKEND_PORT% >> start-backend.bat
start "Veo-tool Backend" cmd /k start-backend.bat
```

**问题**: 需要测试是否有效。

#### 方案 2: 使用 CALL 命令

```batch
call :start_backend
goto :eof

:start_backend
start "Veo-tool Backend" cmd /k "cd /d %CD% && !PYTHON_CMD! -m uvicorn app.main:app --reload --port %BACKEND_PORT%"
```

#### 方案 3: 使用环境变量

```batch
set "VEO_PYTHON=!PYTHON_CMD!"
set "VEO_PORT=%BACKEND_PORT%"
start "Veo-tool Backend" cmd /k "cd /d services\backend && %VEO_PYTHON% -m uvicorn app.main:app --reload --port %VEO_PORT%"
```

#### 方案 4: 修改 Python 检测逻辑返回短路径名

```batch
for %%f in ("!PYTHON_CMD!") do set "PYTHON_CMD=%%~sf"
```

### 依赖问题

**FastAPI 未安装**:

```
ModuleNotFoundError: No module named 'fastapi'
```

**解决方案**:
```cmd
cd E:\User\GitHub\Veo-tool\services\backend
C:\Users\leon3\AppData\Local\Programs\Python\Python310\python.exe -m pip install -r requirements.txt
```

### 测试清单

- [ ] start-dev.bat 能正确检测 Python 路径
- [ ] start-dev.bat 能正确安装依赖
- [ ] start-dev.bat 能正确启动后端服务
- [ ] start-dev.bat 能正确启动前端服务
- [ ] 浏览器能自动打开
- [ ] stop-dev.bat 能正确停止服务
- [ ] status-dev.bat 能正确显示状态

### 相关文件

- `start-dev.bat` - 启动脚本
- `stop-dev.bat` - 停止脚本
- `status-dev.bat` - 状态检查
- `find-python.bat` - Python 检测工具
- `services/backend/requirements.txt` - Python 依赖
