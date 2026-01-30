# Veo-tool 故障排除

## 常见问题

### 安装问题

#### `pnpm: command not found`

**解决方案**：
```bash
npm install -g pnpm
```

#### Python not found

**解决方案**：
1. 安装 Python 3.10+
2. Windows: 从 [python.org](https://python.org) 下载安装
3. Mac: `brew install python@3.10`
4. Linux: `sudo apt install python3.10`

#### 依赖安装失败

**症状**：`npm install` 或 `pip install` 报错

**解决方案**：
```bash
# 清除缓存
npm cache clean --force
pip cache purge

# 删除 node_modules 和 venv
rm -rf node_modules venv

# 重新安装
npm install
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

---

### 运行问题

#### 前端无法启动

**症状**：`Error: listen EADDRINUSE: address already in use :::3000`

**解决方案**：
```bash
# 查找占用端口的进程
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# 杀死进程或换端口
npm run dev -- -p 3001
```

#### 后端无法启动

**症状**：`ModuleNotFoundError: No module named 'fastapi'`

**解决方案**：
```bash
# 确保虚拟环境已激活
source venv/bin/activate  # Mac/Linux
venv\Scripts\activate  # Windows

# 重新安装依赖
pip install -r requirements.txt
```

---

### API 问题

#### Thinking API 调用失败

**症状**：剧本分析无响应或返回错误

**检查清单**：
1. API Key 是否正确
2. Base URL 是否可访问
3. 网络连接是否正常
4. 配额是否用尽

**调试命令**：
```bash
# 测试 API 连接
curl -X POST https://ark.cn-beijing.volces.com/api/v3/chat/completions \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"doubao-seed-1.8-251228-thinking","messages":[{"role":"user","content":"hi"}]}'
```

#### Sora2 API 视频生成失败

**症状**：任务一直处于 `pending` 状态

**可能原因**：
1. API 配额不足
2. 提示词格式不正确
3. 服务器繁忙

**解决方案**：
1. 检查账户余额
2. 简化提示词
3. 等待后重试

#### 图片生成返回空数组

**症状**：`{ urls: [] }`

**可能原因**：
1. API Key 无权限
2. 提示词违反内容政策
3. 服务器错误

**解决方案**：
1. 检查 API Key 权限
2. 修改提示词，避免敏感内容
3. 更换模型（如 `gemini-2.0-flash-exp` 换 `grok-1-image`）

---

### 界面问题

#### 页面空白

**检查清单**：
1. 浏览器控制台是否有错误
2. 前端是否正常运行
3. API 是否可访问

**解决方案**：
```bash
# 检查前端日志
cd apps/web
npm run dev

# 检查浏览器控制台 (F12)
# 查看网络请求是否成功
```

#### 数据丢失

**症状**：刷新页面后数据不见了

**原因**：localStorage 被清空

**解决方案**：
1. 定期导出数据（JSON 格式）
2. 使用后端数据库持久化
3. 避免使用无痕模式

---

### 性能问题

#### 剧本分析慢

**优化方案**：
1. 缓存分析结果
2. 使用更快的模型
3. 分批处理长剧本

#### 视频生成慢

**说明**：视频生成是异步操作，通常需要 1-5 分钟

**优化方案**：
1. 减少视频时长
2. 降低分辨率
3. 并行提交多个任务

---

### 调试技巧

#### 查看详细日志

**前端**：
```bash
# 启用详细日志
NODE_ENV=development npm run dev
```

**后端**：
```bash
# 启用详细日志
uvicorn app.main:app --reload --log-level debug
```

#### 抓取 API 请求

**浏览器**：
1. 打开开发者工具 (F12)
2. 切换到 Network 标签
3. 执行操作
4. 查看 API 请求和响应

#### 使用 Python 测试后端

```python
# test_api.py
import httpx

async def test():
    async with httpx.AsyncClient() as client:
        response = await client.post("http://localhost:8000/api/script/analyze", json={
            "script": "测试剧本"
        })
        print(response.json())

import asyncio
asyncio.run(test())
```

---

### 获取帮助

如果以上方案无法解决问题：

1. **查看项目 Issues**：[GitHub Issues](https://github.com/leon30083/Veo-tool/issues)
2. **创建新 Issue**：提供详细的错误日志和复现步骤
3. **查看文档**：[完整文档](../docs/)
