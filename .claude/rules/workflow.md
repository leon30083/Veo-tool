# Veo Workflow Rules

## Core Workflow

The VEO workflow follows a strict 4-step process:

1. **Step 1: Script Entry (剧本录入)**
   - User inputs script text
   - AI extracts beats with time_start, title, description, duration
   - Output: `ScriptAnalysisResult` with beats array

2. **Step 2: Storyboard Generation (分镜生成)**
   - Generate detailed shots for each beat
   - Include shot_type, duration, dialogue, scene_description, camera_movement
   - Output: `StoryboardScene[]`

3. **Step 3: Four-Grid Preview (四宫格)**
   - Extract characters from script
   - Generate character reference images
   - Generate key scene previews
   - Output: `Character[]` with imageUrl

4. **Step 4: Video Generation (视频生成)**
   - Call Sora2/VEO API with prompts
   - Track task status (pending -> processing -> completed)
   - Output: `VideoTask` with videoUrl

## API Integration Patterns

### Sora2/VEO API
- Platform: JUXIN (sora-2-all) or ZHENZHEN (sora-2)
- Endpoints: `/sora/v1/videos` (create), `/api/task` or `/api/task_info` (query)
- Response fields differ by platform - handle both `id` and `task_id`

### Thinking API (思包)
- Model: `doubao-seed-1.8-251228-thinking`
- Base URL: `https://ark.cn-beijing.volces.com/api`
- Used for: script analysis, character extraction, storyboard generation
- Always returns JSON - parse content from `choices[0].message.content`

### Image Generation API
- Model: `gemini-2.0-flash-exp` or `grok-1-image`
- Base URL: `https://api.jxincm.cn`
- Endpoint: `/v1/images/generations`
- Returns: `{ data: [{ url: string }] }`

## State Management

- Use SWR for data fetching with automatic revalidation
- Store current step in URL query param for shareability
- Persist script and beats to localStorage for recovery
- Characters and storyboard can be regenerated - store in memory

## Error Handling

- API errors should show user-friendly messages
- Task status polling should handle 404 (task not ready) gracefully
- Image generation failures allow retry with different prompt
- Script analysis failures allow manual beat editing
