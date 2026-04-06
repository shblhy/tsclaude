# API 接口文档

## QueryEngine API

### 构造函数

```typescript
constructor(config: Config, apiKey: string)
```

创建查询引擎实例。

**参数**：
- `config`: 配置对象
- `apiKey`: Anthropic API Key

### query()

```typescript
async *query(userMessage: string): AsyncGenerator<QueryChunk>
```

执行查询并返回流式响应。

**参数**：
- `userMessage`: 用户消息

**返回**：
- `AsyncGenerator<QueryChunk>`: 流式响应块

**示例**：
```typescript
const engine = new QueryEngine(config, apiKey);
for await (const chunk of engine.query("你好")) {
  if (chunk instanceof TextChunk) {
    console.log(chunk.text);
  }
}
```

### getMessages()

```typescript
getMessages(): Message[]
```

获取当前对话历史。

**返回**：
- `Message[]`: 消息数组

### resolvePermission()

```typescript
resolvePermission(id: string, decision: 'allow' | 'deny'): void
```

解决权限请求。

**参数**：
- `id`: 权限请求 ID
- `decision`: 决策（允许或拒绝）

## 响应类型

### TextChunk

文本响应块。

```typescript
class TextChunk {
  text: string;
  index: number;
}
```

### ThinkingChunk

思考过程块。

```typescript
class ThinkingChunk {
  thinking: string;
}
```

### ToolCallChunk

工具调用块。

```typescript
class ToolCallChunk {
  toolName: string;
  result: any;
  isError?: boolean;
}
```

### UsageInfo

使用量信息。

```typescript
class UsageInfo {
  inputTokens: number;
  outputTokens: number;
}
```

### PermissionRequest

权限请求。

```typescript
class PermissionRequest {
  id: string;
  toolName: string;
  description: string;
}
```

## 配置接口

### Config

```typescript
interface Config {
  model: string;              // 模型名称
  noTools?: boolean;          // 是否禁用工具
  maxTurns?: number;          // 最大工具调用轮数
  verbose?: boolean;          // 是否显示详细信息
  cwd?: string;               // 工作目录
  permissionMode?: string;    // 权限模式
  allowedTools?: string[];    // 允许的工具列表
  disallowedTools?: string[]; // 禁用的工具列表
  temperature?: number;       // API temperature
  topP?: number;              // API top_p
}
```

### 默认配置

```typescript
{
  model: 'claude-sonnet-4-6',
  maxTurns: 10,
  verbose: false,
  permissionMode: 'default'
}
```

## 工具接口

### BaseTool

所有工具的基类。

```typescript
abstract class BaseTool {
  abstract name: string;
  abstract description: string;
  abstract inputSchema: object;
  
  abstract execute(input: any): Promise<any>;
}
```

### 实现自定义工具

```typescript
class MyTool extends BaseTool {
  name = 'my_tool';
  description = '我的自定义工具';
  inputSchema = {
    type: 'object',
    properties: {
      param: { type: 'string' }
    },
    required: ['param']
  };
  
  async execute(input: { param: string }) {
    // 实现工具逻辑
    return { result: 'success' };
  }
}
```

## 服务模块 API

### ContextWindowManager

上下文窗口管理器。

```typescript
class ContextWindowManager {
  constructor(maxTokens: number, threshold: number);
  
  updateUsage(inputTokens: number, outputTokens: number): void;
  needsCompression(): boolean;
  reset(): void;
  getUsage(): { input: number; output: number; total: number };
}
```

### RetryStrategy

重试策略引擎。

```typescript
class RetryStrategy {
  constructor(maxRetries: number, maxDelay: number);
  
  shouldRetry(error: any, attempt: number): boolean;
  getDelay(attempt: number): number;
  isRetryableError(error: any): boolean;
}
```

### CacheStrategy

提示词缓存策略。

```typescript
class CacheStrategy {
  constructor(minLength: number);
  
  shouldCache(content: string): boolean;
  recordHit(): void;
  recordMiss(): void;
  getHitRate(): number;
  suggestBreakpoints(messages: Message[]): number[];
}
```

### MessageCompactor

消息压缩器。

```typescript
class MessageCompactor {
  constructor(keepRecent: number);
  
  compact(messages: Message[]): Message[];
  generateSummary(messages: Message[]): string;
}
```

### ToolResultCache

工具结果缓存。

```typescript
class ToolResultCache {
  constructor(ttl: number);
  
  get(toolName: string, params: any): any | null;
  set(toolName: string, params: any, result: any): void;
  clear(): void;
  cleanup(): void;
}
```

## 错误处理

### 错误类型

```typescript
// API 错误
class ApiError extends Error {
  statusCode: number;
  response: any;
}

// 工具执行错误
class ToolExecutionError extends Error {
  toolName: string;
  input: any;
}

// 权限错误
class PermissionDeniedError extends Error {
  toolName: string;
}
```

### 错误处理示例

```typescript
try {
  for await (const chunk of engine.query("你好")) {
    // 处理响应
  }
} catch (error) {
  if (error instanceof ApiError) {
    console.error('API 错误:', error.statusCode);
  } else if (error instanceof ToolExecutionError) {
    console.error('工具执行失败:', error.toolName);
  } else {
    console.error('未知错误:', error.message);
  }
}
```

## 事件系统

### 事件类型

```typescript
type QueryEvent = 
  | { type: 'text'; text: string }
  | { type: 'thinking'; thinking: string }
  | { type: 'tool_call'; toolName: string; result: any }
  | { type: 'usage'; inputTokens: number; outputTokens: number }
  | { type: 'permission'; id: string; toolName: string };
```

### 监听事件

```typescript
for await (const chunk of engine.query("你好")) {
  if (chunk instanceof TextChunk) {
    // 处理文本
  } else if (chunk instanceof ThinkingChunk) {
    // 处理思考过程
  } else if (chunk instanceof ToolCallChunk) {
    // 处理工具调用
  }
}
```

## 最佳实践

### 1. 错误处理

始终使用 try-catch 包裹 API 调用：

```typescript
try {
  for await (const chunk of engine.query(message)) {
    // 处理响应
  }
} catch (error) {
  // 处理错误
}
```

### 2. 资源清理

使用完毕后清理资源：

```typescript
const engine = new QueryEngine(config, apiKey);
try {
  // 使用 engine
} finally {
  // 清理资源（如果需要）
}
```

### 3. 权限管理

合理设置权限模式：

```typescript
const config = {
  permissionMode: 'default',  // 默认模式
  allowedTools: ['Read', 'Write'],  // 允许的工具
  disallowedTools: ['Bash']  // 禁用的工具
};
```

### 4. 性能优化

使用缓存和压缩策略：

```typescript
const cache = new ToolResultCache(60000);  // 60 秒 TTL
const compactor = new MessageCompactor(10);  // 保留最近 10 条
```

## 参考资料

- [快速开始](../guide/快速开始.md)
- [架构设计](../guide/架构设计.md)
- [常用命令](常用命令.md)
