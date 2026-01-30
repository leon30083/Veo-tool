# Veo Workflow Skill

AI 辅助视频生成工具的专用工作流 Skill。

## 触发短语

- "生成 VEO 视频"
- "分析剧本"
- "提取角色"
- "生成分镜"
- "创建视频任务"

## 功能

### 剧本分析

将小说/脚本自动拆解为 Beat 列表：

```typescript
// 调用方式
const result = await thinkingClient.analyzeScript({
  script: "老人站在瀑布前...",
  options: { language: "zh" }
})

// 返回结果
{
  beats: [
    {
      index: 1,
      time_start: "0s",
      title: "秘境征服",
      description: "老人站在瀑布前...",
      duration: 8
    }
  ],
  total_duration: 40,
  beat_count: 5
}
```

### 角色提取

从剧本中提取角色并生成参考图提示词：

```typescript
const { characters } = await thinkingClient.extractCharacters(script)

// 返回结果
{
  characters: [
    {
      id: "char_001",
      name: "李长生",
      description: "白发苍苍的老者，身穿青色长袍...",
      visual_tags: ["老人", "白发", "长袍", "仙风道骨"],
      characterSheetPrompt: "Character sheet of an elderly Daoist..."
    }
  ]
}
```

### 分镜生成

为每个 Beat 生成详细的镜头描述：

```typescript
const { scenes } = await thinkingClient.generateStoryboard(
  beats,
  script
)

// 返回结果
{
  scenes: [
    {
      beat_index: 1,
      shot_type: "远景",
      duration: 3,
      scene_description: "壮观的瀑布从高崖倾泻而下...",
      camera_movement: "缓慢推近"
    }
  ]
}
```

### 视频生成

调用 Sora2/VEO API 生成视频：

```typescript
const { taskId } = await soraClient.createVideoTask({
  prompt: " cinematic shot of...",
  options: {
    platform: "JUXIN",
    model: "sora-2-all",
    size: "1920x1080",
    seconds: 5
  }
})

// 查询状态
const { status, videoUrl } = await soraClient.getTaskStatus(taskId)
```

## 工作流状态机

```
Step 1: 剧本录入
  ├─ 用户输入脚本
  ├─ AI 分析提取 Beats
  └─ 用户确认/编辑 Beats
      ↓
Step 2: 分镜生成
  ├─ AI 生成分镜镜头
  ├─ AI 提取角色（并行）
  └─ 用户调整分镜
      ↓
Step 3: 四宫格
  ├─ 生成角色参考图
  ├─ 生成关键场景预览
  └─ 用户选择/重新生成
      ↓
Step 4: 视频生成
  ├─ 提交视频任务
  ├─ 轮询任务状态
  └─ 下载/预览视频
```

## API 配置

### 聚鑫 (JUXIN)
- Base URL: `https://api.jxincm.cn`
- Sora2 Model: `sora-2-all`
- 文生图 Model: `gemini-2.0-flash-exp`

### 贞贞 (ZHENZHEN)
- Base URL: `https://ai.t8star.cn`
- Sora2 Model: `sora-2` / `sora-2-pro`

### 思包 (Thinking)
- Base URL: `https://ark.cn-beijing.volces.com/api`
- Model: `doubao-seed-1.8-251228-thinking`
