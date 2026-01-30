# Coding Style

## TypeScript / React

### File Organization

- Components in `components/` folder
- Each component file: 200-400 lines max
- Extract utilities to `lib/utils.ts`
- Custom hooks in `lib/hooks/`
- API clients in `lib/api/`

### Component Structure

```tsx
// Good: Clear component structure
export function ScriptInput({ value, onChange }: Props) {
  // 1. Hooks first
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  // 2. Event handlers
  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    // ...
  }

  // 3. Effects
  useEffect(() => {
    // ...
  }, [])

  // 4. Render
  return (
    <div className="...">
      {/* ... */}
    </div>
  )
}
```

### Immutable State Updates

```tsx
// WRONG: Mutation
beats.push(newBeat)
setBeats(beats)

// CORRECT: Immutable
setBeats([...beats, newBeat])

// For array updates:
setBeats(beats.map((beat, i) =>
  i === index ? { ...beat, title: newTitle } : beat
))
```

### Custom Hooks

```tsx
// Good: Reusable hook for data fetching
export function useScriptAnalysis(script: string) {
  const { data, error, mutate } = useSWR(
    script ? `/api/script/analyze` : null,
    () => client.analyzeScript({ script })
  )

  return {
    beats: data?.result?.beats,
    isLoading: !error && !data,
    error,
    refresh: mutate,
  }
}
```

## Python

### Type Hints

```python
# Always use type hints
from typing import Optional, List

async def create_video_task(
    prompt: str,
    options: Optional[dict] = None
) -> dict:
    ...
```

### Docstrings

```python
def analyze_script(script: str) -> ScriptAnalysisResult:
    """Analyze a script and extract beats.

    Args:
        script: The script text to analyze

    Returns:
        ScriptAnalysisResult with beats array

    Raises:
        APIError: If the API call fails
    """
    ...
```

### Async/Await

```python
# Always use async for I/O operations
async def get_task_status(task_id: str) -> dict:
    async with httpx.AsyncClient() as client:
        response = await client.get(...)
        return response.json()
```

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Component | PascalCase | `ScriptInput` |
| Hook | camelCase with `use` prefix | `useScriptAnalysis` |
| Function | camelCase | `analyzeScript` |
| Constant | UPPER_SNAKE_CASE | `DEFAULT_MODEL` |
| Type/Interface | PascalCase | `ScriptBeat` |

## Error Handling

```tsx
// Frontend: Show user-friendly errors
try {
  await createVideoTask(prompt)
} catch (error) {
  setError(error instanceof Error ? error.message : 'Unknown error')
}
```

```python
# Backend: Use HTTPException
if not api_key:
    raise HTTPException(
        status_code=401,
        detail="API key is required"
    )
```
