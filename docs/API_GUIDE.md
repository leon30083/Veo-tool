# Veo-tool API 使用指南

## 概述

Veo-tool 通过后端 API 统一管理多个第三方服务的调用。本文档介绍所有可用的 API 端点。

## 基础 URL

开发环境：`http://localhost:8000`

## 认证

当前版本无需认证。生产环境将添加 API Key 认证。

---

## API 端点

### 健康检查

```http
GET /health
```

**响应示例**：
```json
{
  "status": "healthy"
}
```

---

### 剧本分析

```http
POST /api/script/analyze
```

**请求体**：
```json
{
  "script": "李长生站在瀑布前...",
  "options": {
    "language": "zh",
    "model": "doubao-seed-1.8-251228-thinking"
  }
}
```

**响应示例**：
```json
{
  "result": {
    "beats": [
      {
        "index": 1,
        "time_start": "0s",
        "title": "秘境征服",
        "description": "老人站在瀑布前...",
        "duration": 8
      }
    ],
    "total_duration": 40,
    "beat_count": 5
  }
}
```

---

### 角色提取

```http
POST /api/script/characters
```

**请求体**：
```json
{
  "script": "李长生站在瀑布前...",
  "options": {
    "language": "zh"
  }
}
```

**响应示例**：
```json
{
  "characters": [
    {
      "id": "char_001",
      "name": "李长生",
      "description": "白发苍苍的老者...",
      "visual_tags": ["老人", "白发"],
      "characterSheetPrompt": "Character sheet of..."
    }
  ]
}
```

---

### 分镜生成

```http
POST /api/storyboard/generate
```

**请求体**：
```json
{
  "beats": [...],
  "script": "原始剧本文本",
  "options": {
    "language": "zh"
  }
}
```

**响应示例**：
```json
{
  "scenes": [
    {
      "beat_index": 1,
      "shot_type": "远景",
      "duration": 3,
      "scene_description": "壮观的大瀑布...",
      "camera_movement": "缓慢推近"
    }
  ]
}
```

---

### 视频任务创建

```http
POST /api/video/create
```

**请求体**：
```json
{
  "prompt": "cinematic shot of...",
  "options": {
    "platform": "JUXIN",
    "model": "sora-2-all",
    "size": "1920x1080",
    "seconds": 5
  }
}
```

**响应示例**：
```json
{
  "taskId": "task_abc123",
  "status": "pending"
}
```

---

### 视频任务状态

```http
GET /api/video/status/{task_id}
```

**响应示例**：
```json
{
  "taskId": "task_abc123",
  "status": "completed",
  "progress": 100,
  "videoUrl": "https://..."
}
```

**状态值**：
- `pending` - 任务排队中
- `processing` - 任务处理中
- `completed` - 任务完成
- `failed` - 任务失败

---

### 角色参考图生成

```http
POST /api/image/character
```

**请求体**：
```json
{
  "prompt": "Character sheet of elderly Daoist...",
  "options": {
    "model": "gemini-2.0-flash-exp",
    "size": "1024x1024",
    "n": 3
  }
}
```

**响应示例**：
```json
{
  "urls": [
    "https://...",
    "https://...",
    "https://..."
  ]
}
```

---

### 场景预览图生成

```http
POST /api/image/scene
```

**请求体**：
```json
{
  "prompt": "Cinematic scene of waterfall...",
  "options": {
    "model": "gemini-2.0-flash-exp",
    "size": "1920x1080",
    "n": 1
  }
}
```

**响应示例**：
```json
{
  "urls": ["https://..."]
}
```

---

## 错误响应

所有错误响应格式：

```json
{
  "error": "错误描述",
  "detail": "详细错误信息"
}
```

**HTTP 状态码**：
- `400` - 请求参数错误
- `401` - 未认证
- `500` - 服务器错误

---

## 速率限制

当前版本无速率限制。生产环境将根据 API Key 设置限制。

---

## 第三方 API 配置

### 聚鑫 (JUXIN)
- Base URL: `https://api.jxincm.cn`
- 文档: （待补充）

### 贞贞 (ZHENZHEN)
- Base URL: `https://ai.t8star.cn`
- 文档: （待补充）

### 思包 (Thinking)
- Base URL: `https://ark.cn-beijing.volces.com/api`
- 模型: `doubao-seed-1.8-251228-thinking`
- 文档: （待补充）
