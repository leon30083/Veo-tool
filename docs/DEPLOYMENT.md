# Veo-tool 部署指南

## 开发环境

### 前置要求

- Node.js 18+
- Python 3.10+
- pnpm 8+

### 安装步骤

1. **克隆仓库**
   ```bash
   git clone https://github.com/leon30083/Veo-tool.git
   cd Veo-tool
   ```

2. **安装前端依赖**
   ```bash
   npm install
   # 或
   pnpm install
   ```

3. **配置环境变量**
   ```bash
   cp .env.example .env
   # 编辑 .env 文件，填入 API Keys
   ```

4. **安装 Python 依赖**
   ```bash
   cd services/backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

5. **启动开发服务器**

   **前端**（终端 1）：
   ```bash
   cd apps/web
   npm run dev
   # 访问 http://localhost:3000
   ```

   **后端**（终端 2）：
   ```bash
   cd services/backend
   uvicorn app.main:app --reload --port 8000
   # 访问 http://localhost:8000/docs 查看 API 文档
   ```

---

## 生产环境

### 前端部署 (Vercel)

1. **连接 GitHub 仓库**
   - 登录 [Vercel](https://vercel.com)
   - 点击 "New Project"
   - 导入 Veo-tool 仓库

2. **配置构建设置**
   - Framework Preset: Next.js
   - Root Directory: `apps/web`
   - Build Command: `npm run build`
   - Output Directory: `.next`

3. **环境变量**
   在 Vercel 项目设置中添加：
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.com
   ```

4. **部署**
   - 点击 "Deploy"
   - Vercel 自动构建和部署

### 后端部署

#### 方案 A: Railway

1. **准备**
   ```bash
   # 安装 Railway CLI
   npm install -g railway

   # 登录
   railway login
   ```

2. **部署**
   ```bash
   cd services/backend
   railway init
   railway up
   ```

3. **配置环境变量**
   在 Railway Dashboard 中设置：
   - `JUXIN_API_KEY`
   - `ZHENZHEN_API_KEY`
   - `THINKING_API_KEY`
   - 等等...

#### 方案 B: Docker

1. **创建 Dockerfile**
   ```dockerfile
   FROM python:3.10-slim

   WORKDIR /app

   COPY requirements.txt .
   RUN pip install --no-cache-dir -r requirements.txt

   COPY app ./app

   CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
   ```

2. **构建镜像**
   ```bash
   docker build -t veo-backend .
   ```

3. **运行容器**
   ```bash
   docker run -d -p 8000:8000 --env-file .env veo-backend
   ```

#### 方案 C: 自建服务器

1. **使用 Nginx 反向代理**

   `/etc/nginx/sites-available/veo-tool`:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location /api {
           proxy_pass http://127.0.0.1:8000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }

       location / {
           proxy_pass http://127.0.0.1:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

2. **使用 Systemd 管理后端服务**

   `/etc/systemd/system/veo-backend.service`:
   ```ini
   [Unit]
   Description=Veo-tool Backend
   After=network.target

   [Service]
   User=www-data
   WorkingDirectory=/var/www/Veo-tool/services/backend
   ExecStart=/var/www/Veo-tool/services/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```

   ```bash
   sudo systemctl enable veo-backend
   sudo systemctl start veo-backend
   ```

---

## 环境变量

### 前端 (`.env.local`)
```bash
# API Base URL
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 后端 (`.env`)
```bash
# Sora2/VEO API
JUXIN_API_KEY=your_juxin_api_key
ZHENZHEN_API_KEY=your_zhenzhen_api_key

# Thinking API
THINKING_API_KEY=your_thinking_api_key
THINKING_BASE_URL=https://ark.cn-beijing.volces.com/api

# Image Generation
GEMINI_API_KEY=your_gemini_api_key

# Optional: Database
DATABASE_URL=postgresql://user:password@localhost:5432/veotool
```

---

## 常见问题

### 端口冲突
- 前端默认 3000，后端默认 8000
- 修改端口：`npm run dev -- -p 3001`

### CORS 错误
- 确保后端 `CORSMiddleware` 配置正确
- 生产环境设置正确的 `allow_origins`

### Python 依赖安装失败
- 使用 `pip install --upgrade pip` 升级 pip
- 尝试使用国内镜像：`pip install -i https://pypi.tuna.tsinghua.edu.cn/simple`

### 视频生成超时
- Sora2/VEO API 视频生成可能需要几分钟
- 使用轮询而非等待返回
- 前端显示进度条

---

## 监控和日志

### 后端日志
```bash
# 开发环境：控制台输出
# 生产环境：使用 systemd journal
sudo journalctl -u veo-backend -f
```

### 前端监控
- 集成 Vercel Analytics
- 或使用 Sentry

### API 监控
- 记录 API 调用次数
- 监控响应时间
- 追踪错误率
