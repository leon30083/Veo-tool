# Bug 记录

## start-dev.bat 后端启动失败 ✅ 已修复

**日期**: 2025-01-31
**状态**: 已修复

### 问题描述

`start-dev.bat` 脚本无法正确启动后端服务。后端窗口打开后立即报错退出。

### 错误信息 #1 (已解决 - 路径引号问题)

```
'\"C:\Users\leon3\AppData\Local\Programs\Python\Python310\python.exe\"' 不是内部或外部命令，也不是可运行的程序或批处理文件。
```

**解决方案**: 使用临时脚本文件 (`start-backend.bat`) 避免引号嵌套问题。

### 错误信息 #2 (实际问题 - Pydantic 验证错误)

```
pydantic_core._pydantic_core.ValidationError: 3 validation errors for Settings
GITHUB_TOKEN
  Extra inputs are not permitted [type=extra_forbidden, input_value='your_github_pat', input_type=str]
NEXT_PUBLIC_API_KEY
  Extra inputs are not permitted [type=extra_forbidden, input_value='http://localhost:8000', input_type=str]
NODE_ENV
  Extra inputs are not permitted [type=extra_forbidden, input_value='development', input_type=str]
```

### 根本原因

`.env` 文件包含前端环境变量，但 Pydantic v2 的 `BaseSettings` 默认拒绝额外字段 (`extra="forbid"`).

**问题文件**: `services/backend/app/config.py`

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

### 修复方案 ✅

**修改 `services/backend/app/config.py`:**

```python
model_config = SettingsConfigDict(
    env_file=".env",
    env_file_encoding="utf-8",
    case_sensitive=True,
    extra="ignore",  # 忽略前端环境变量
)
```

**添加 `extra="ignore"` 配置**，允许 Pydantic 忽略 `.env` 文件中未定义的前端环境变量。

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

- [x] start-dev.bat 能正确检测 Python 路径
- [x] start-dev.bat 能正确安装依赖
- [x] start-dev.bat 能正确启动后端服务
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
