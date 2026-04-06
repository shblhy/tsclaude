# TDD 开发计划 - 第 N 轮

## 目标
实现 Claude API 集成和流式处理核心功能

## 待实现功能（10个）

### API 层
1. **ClaudeApiClient** - Claude API 客户端封装
2. **StreamingResponseHandler** - 流式响应处理器
3. **MessageBuilder** - API 消息构建器
4. **TokenCounter** - Token 计数和预算管理

### 工具执行层
5. **ToolCallParser** - 工具调用解析器
6. **ToolResultFormatter** - 工具结果格式化器
7. **ToolExecutionQueue** - 工具执行队列

### UI 交互层
8. **MessageRenderer** - 消息渲染组件
9. **StreamingDisplay** - 流式输出显示
10. **ErrorDisplay** - 错误信息展示

## 开发原则
- TDD：先写测试，再写实现
- 最小化：只写必要代码
- 单一职责：每个模块功能单一
