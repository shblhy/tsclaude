/**
 * 第3层：业务逻辑层 - 消息管线（QueryEngine）
 *
 * 对应 Claude Code 的 src/QueryEngine.ts
 *
 * 核心职责：
 * - 维护对话历史（messages）
 * - 构建系统提示词
 * - 驱动 API 调用 + 工具调用循环（最多 maxTurns 轮）
 * - 通过 AsyncGenerator yield 流式文本和权限请求
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';
import type { Config } from '../infra/config.js';
import { APIClient } from './api_client.js';
import { sanitizeToolOutput as sanitize } from './output_sanitizer.js';
import { ToolRegistry } from '../tools/registry.js';
import { PermissionChecker } from '../tools/permissions.js';
import { PermissionRequest } from '../tools/base.js';
import { buildClaudeMdPrompt } from './claudemd.js';
import { collectEnvInfo } from './env_info.js';
import { HooksEngine } from '../infra/hooks.js';
import { smartCompact } from './smart_compact.js';

/** token 用量信息 */
export class UsageInfo {
  constructor(
    public readonly inputTokens: number,
    public readonly outputTokens: number,
    public readonly cacheReadTokens: number = 0,
    public readonly cacheCreationTokens: number = 0,
  ) {}
}

/** 工具调用信息（通知 UI 层显示） */
export class ToolCallInfo {
  constructor(
    public readonly toolName: string,
    public readonly args: Record<string, unknown>,
    public readonly phase: 'start' | 'end',
    public readonly result?: string,
    public readonly isError?: boolean,
  ) {}
}

/** yield 类型：文本字符串 或 权限请求 或 token 用量 或 工具调用信息 或 用户提问 */
export class AskUserRequest {
  constructor(
    public readonly id: string,
    public readonly question: string,
    public readonly options?: Array<{ label: string; value: string }>,
  ) {}
}

export type QueryChunk = string | PermissionRequest | UsageInfo | ToolCallInfo | AskUserRequest;

const MAX_TOOL_OUTPUT = 8000;

/** 截断超长工具输出，防止撑爆上下文，并检测 prompt injection */
export function truncateToolOutput(content: string): string {
  let result = content;
  if (result.length > MAX_TOOL_OUTPUT) {
    result = result.slice(0, MAX_TOOL_OUTPUT) + `\n\n[输出已截断，共 ${content.length} 字符，显示前 ${MAX_TOOL_OUTPUT}]`;
  }
  const sanitized = sanitize(result);
  return sanitized.content;
}

/** 将 QueryChunk 转为 JSON 行（供 --json 模式使用） */
export function chunkToJsonLine(chunk: QueryChunk): string {
  if (typeof chunk === 'string') {
    return JSON.stringify({ type: 'text', text: chunk });
  }
  if (chunk instanceof UsageInfo) {
    return JSON.stringify({
      type: 'usage',
      input_tokens: chunk.inputTokens,
      output_tokens: chunk.outputTokens,
      cache_read_tokens: chunk.cacheReadTokens,
      cache_creation_tokens: chunk.cacheCreationTokens,
    });
  }
  if (chunk instanceof ToolCallInfo) {
    return JSON.stringify({
      type: 'tool_use',
      name: chunk.toolName,
      phase: chunk.phase,
      input: chunk.args,
      ...(chunk.result !== undefined && { result: chunk.result }),
      ...(chunk.isError !== undefined && { is_error: chunk.isError }),
    });
  }
  if (chunk instanceof PermissionRequest) {
    return JSON.stringify({
      type: 'permission_request',
      id: chunk.id,
      tool: chunk.toolName,
      description: chunk.description,
    });
  }
  if (chunk instanceof AskUserRequest) {
    return JSON.stringify({
      type: 'ask_user',
      id: chunk.id,
      question: chunk.question,
      options: chunk.options,
    });
  }
  return JSON.stringify({ type: 'unknown', data: String(chunk) });
}

export class QueryEngine {
  private apiClient:    APIClient;
  private toolRegistry: ToolRegistry;
  private permChecker:  PermissionChecker;
  private hooksEngine:  HooksEngine;
  private messages:     MessageParam[] = [];
  /** 等待 UI 层填入的权限决策 */
  private pendingPerms = new Map<string, 'once' | 'session' | 'deny'>();
  /** 等待 UI 层填入的用户回答 */
  private pendingAskUser = new Map<string, string>();
  /** API 重试回调 */
  onRetry?: (attempt: number, delay: number, error: any) => void;
  /** 固定上下文（pin） */
  private pinnedContext: string[] = [];
  /** API 参数 */
  private _temperature?: number;
  private _topP?: number;
  private _maxTokensOverride?: number;
  private _thinking?: { type: 'enabled'; budget_tokens: number };

  constructor(private config: Config, apiKey: string) {
    this.apiClient    = new APIClient(apiKey, config.baseUrl);
    this.toolRegistry = new ToolRegistry(config);
    this.permChecker  = new PermissionChecker(config);
    this.hooksEngine  = new HooksEngine(config.hooks ?? {});
    // 从配置初始化 API 参数
    if (config.temperature !== undefined) this._temperature = config.temperature;
    if (config.topP !== undefined) this._topP = config.topP;
  }

  /** 输出调试信息到 stderr（仅 verbose 模式） */
  private debug(msg: string): void {
    if (this.config.verbose) {
      process.stderr.write(`[debug] ${msg}\n`);
    }
  }

  /**
   * 主对话循环，对应 QueryEngine.submitMessage()
   *
   * 使用 AsyncGenerator：
   * - yield string          → 流式文本，UI 层实时渲染
   * - yield PermissionRequest → 暂停，UI 层弹权限对话框
   */
  async *submit(prompt: string): AsyncGenerator<QueryChunk> {
    this.messages.push({ role: 'user', content: prompt });
    this.debug(`submit: prompt=${prompt.slice(0, 80)}... messages=${this.messages.length}`);

    for (let turn = 0; turn < this.config.maxTurns; turn++) {
      this.debug(`turn ${turn + 1}/${this.config.maxTurns} model=${this.config.model}`);
      const { text, rawContent, toolCalls, inputTokens } = yield* this.callApi();
      this.debug(`API 响应: text=${text.length}chars toolCalls=${toolCalls.length} inputTokens=${inputTokens}`);

      // 自动 compact：基于 API 返回的实际 inputTokens
      const threshold = this.config.autoCompactThreshold;
      if (threshold > 0 && inputTokens > threshold && this.messages.length > 4) {
        this.compact();
        yield `\n⚡ 上下文已自动压缩（inputTokens: ${inputTokens} 超过阈值 ${threshold}）\n`;
      }

      // 没有工具调用：本轮结束
      if (!toolCalls.length) {
        this.messages.push({ role: 'assistant', content: text });
        return;
      }

      // 助手消息（含工具调用）
      this.messages.push({ role: 'assistant', content: rawContent });

      // 执行所有工具，收集结果
      // 并发优化：concurrencySafe 且无需权限的工具并行执行
      const toolResults: Array<{
        type: 'tool_result';
        tool_use_id: string;
        content: string | any[];
        is_error: boolean;
      }> = [];

      // 分类：可并发 vs 需顺序执行
      const concurrent: typeof toolCalls = [];
      const sequential: typeof toolCalls = [];

      for (const call of toolCalls) {
        const tool = this.toolRegistry.get(call.name!);
        if (tool && tool.isConcurrencySafe() && tool.isReadOnly()) {
          concurrent.push(call);
        } else {
          sequential.push(call);
        }
      }

      // 并发执行只读且并发安全的工具
      if (concurrent.length > 1) {
        const promises = concurrent.map(async (call) => {
          const tool = this.toolRegistry.get(call.name!)!;
          const result = await Promise.resolve(tool.execute(call.input ?? {}) as any);
          return { call, result };
        });
        const results = await Promise.all(promises);
        for (const { call, result } of results) {
          toolResults.push({
            type:        'tool_result',
            tool_use_id: call.id!,
            content:     truncateToolOutput(result.content),
            is_error:    result.isError,
          });
        }
      } else {
        // 单个并发工具也走顺序流程（保留 yield 通知）
        sequential.unshift(...concurrent);
      }

      // 顺序执行需要权限或非并发安全的工具
      for (const call of sequential) {
        const result = yield* this.executeOneTool(call.id!, call.name!, call.input ?? {});
        let content = truncateToolOutput(result.content);
        // 错误上下文增强：告诉模型可以自动修正
        if (result.isError) {
          content += '\n\n[系统提示: 工具执行出错，请分析错误原因并尝试修正后重试，或换用其他方式完成任务]';
        }
        // 图片等多模态工具结果：使用 contentBlocks 代替纯文本
        const contentBlocks = (result as any).contentBlocks;
        toolResults.push({
          type:        'tool_result',
          tool_use_id: call.id!,
          content:     contentBlocks ? contentBlocks : content,
          is_error:    result.isError,
        });
      }

      // 工具结果反馈给模型（下一轮继续）
      this.messages.push({ role: 'user', content: toolResults });
    }
  }

  /** 调用 API，流式 yield 文本，最后返回完整响应结构 */
  private async *callApi() {
    let text = '';
    let rawContent: import('@anthropic-ai/sdk/resources.js').ContentBlock[] = [];
    const toolCalls: Array<{ id?: string; name?: string; input?: Record<string, unknown> }> = [];
    let lastInputTokens = 0;

    for await (const chunk of this.apiClient.stream({
      model:    this.config.model,
      system:   this.buildSystemPrompt(),
      messages: this.messages,
      tools:    this.toolRegistry.getSchema(),
      maxTokens: this._maxTokensOverride ?? this.getMaxTokens(),
      temperature: this._temperature,
      topP: this._topP,
      thinking: this._thinking,
      onRetry: this.onRetry,
    })) {
      if (chunk.type === 'thinking') {
        yield '\n💭 思考中...\n';
      } else if (chunk.type === 'thinking_delta' && chunk.text) {
        yield chunk.text;
      } else if (chunk.type === 'text' && chunk.text) {
        text += chunk.text;
        yield chunk.text;                    // 流式 yield 给 UI 层渲染
      } else if (chunk.type === 'raw_content' && chunk.content) {
        rawContent = chunk.content;
      } else if (chunk.type === 'tool_use') {
        toolCalls.push(chunk);
      } else if (chunk.type === 'usage' && chunk.usage) {
        lastInputTokens = chunk.usage.inputTokens;
        yield new UsageInfo(
          chunk.usage.inputTokens,
          chunk.usage.outputTokens,
          chunk.usage.cacheReadTokens ?? 0,
          chunk.usage.cacheCreationTokens ?? 0,
        );
      }
    }

    return { text, rawContent, toolCalls, inputTokens: lastInputTokens };
  }

  /**
   * 执行单个工具调用
   *
   * 对应 StreamingToolExecutor 的单工具执行路径：
   * 1. 权限检查
   * 2. 若需询问 → yield PermissionRequest（暂停）→ 等待 resolvePermission()
   * 3. 执行工具
   */
  private async *executeOneTool(
    id: string,
    name: string,
    input: Record<string, unknown>,
  ) {
    const tool = this.toolRegistry.get(name);
    if (!tool) {
      return { content: `工具 ${name} 不存在`, isError: true };
    }

    // PreToolUse hooks
    const preResults = await this.hooksEngine.run('PreToolUse', { tool: name, input });
    for (const hr of preResults) {
      if (hr.blocked) {
        const msg = hr.stderr?.trim() || hr.stdout?.trim() || 'Hook 阻止了此操作';
        return { content: `[hook 阻止] ${msg}`, isError: true };
      }
      if (hr.stdout) {
        yield `\n<user-prompt-submit-hook>\n${hr.stdout.trim()}\n</user-prompt-submit-hook>\n`;
      }
    }

    const perm = this.permChecker.check(tool, input);

    if (perm.needAsk) {
      // yield 权限请求，暂停此 generator，等待 UI 层通过 resolvePermission() 填入决策
      yield new PermissionRequest(id, name, perm.description);

      const decision = await this.waitPermission(id);
      if (decision === 'deny') {
        return { content: '用户拒绝了此操作', isError: true };
      }
      if (decision === 'session') {
        this.permChecker.grantSession(name, input);
      }
    }

    this.debug(`tool start: ${name} args=${JSON.stringify(input).slice(0, 100)}`);
    yield new ToolCallInfo(name, input, 'start');
    // 优先使用 executeAsync（支持异步工具如 SleepTool）
    const execFn = (tool as any).executeAsync ? (tool as any).executeAsync.bind(tool) : tool.execute.bind(tool);
    const result = await Promise.resolve(execFn(input) as unknown as Promise<import('../tools/base.js').ToolResult> | import('../tools/base.js').ToolResult);
    this.debug(`tool end: ${name} isError=${result.isError} content=${result.content.length}chars`);
    yield new ToolCallInfo(name, input, 'end', result.content, result.isError);

    // AskUser 特殊处理：暂停等待用户回答
    if (name === 'AskUser' && result.content.startsWith('[ASKUSER]')) {
      const askId = id;
      const options = (input['options'] as Array<{ label: string; value: string }>) ?? undefined;
      yield new AskUserRequest(askId, String(input['question'] ?? ''), options);
      const answer = await this.waitAskUser(askId);
      // 将用户回答替换为工具结果
      return { content: `用户回答: ${answer}`, isError: false };
    }

    // PostToolUse hooks
    await this.hooksEngine.run('PostToolUse', { tool: name, input, output: result.content });

    return result;
  }

  private buildSystemPrompt(): string {
    const parts = [
      '你是 tsclaude，一个 AI 编程助手。协助用户完成软件工程任务。',
      '',
      '# 环境信息',
      collectEnvInfo(this.config.cwd),
      '',
      `可用工具: ${this.toolRegistry.names().join(', ')}`,
      '',
      '# 行为准则',
      '- 先读取文件再修改，理解现有代码后再建议修改',
      '- 使用专用工具（Read/Write/Edit/Glob/Grep）而非 Bash 来操作文件',
      '- 保持简洁，直接回答问题',
    ];
    const claudeMd = buildClaudeMdPrompt(this.config.cwd);
    if (claudeMd) {
      parts.push('', '# 项目指令（来自 CLAUDE.md）', claudeMd);
    }
    if (this.pinnedContext.length > 0) {
      parts.push('', '# 固定上下文（用户 /pin）', ...this.pinnedContext);
    }
    return parts.join('\n');
  }

  clearHistory(): void {
    this.messages = [];
  }

  /** 撤销最后一轮对话：从末尾向前删除，直到删掉最近的真正用户消息 */
  undoLastTurn(): { removed: number; preview: string; fullContent: string } {
    if (this.messages.length === 0) {
      return { removed: 0, preview: '', fullContent: '' };
    }
    let removed = 0;
    let preview = '';
    let fullContent = '';
    while (this.messages.length > 0) {
      const msg = this.messages[this.messages.length - 1];
      this.messages.pop();
      removed++;
      if (msg.role === 'user' && typeof msg.content === 'string') {
        fullContent = msg.content;
        preview = msg.content.slice(0, 80);
        break;
      }
    }
    return { removed, preview, fullContent };
  }

  /** 获取工具注册表（供 MCP 工具注入） */
  getToolRegistry(): ToolRegistry {
    return this.toolRegistry;
  }

  /** 批量注册工具（便捷方法，内部调用 toolRegistry.registerAll） */
  registerTools(tools: import('../tools/base.js').Tool[]): void {
    this.toolRegistry.registerAll(tools);
  }

  /** 获取当前对话历史（供持久化使用） */
  getMessages(): MessageParam[] {
    return this.messages;
  }

  /** 获取系统提示词（供上下文分析使用） */
  getSystemPrompt(): string {
    return this.buildSystemPrompt();
  }

  /** 添加上下文信息到对话（作为 user 消息） */
  addContext(text: string): void {
    this.messages.push({ role: 'user', content: `[上下文信息]\n${text}` });
    this.messages.push({ role: 'assistant', content: '已收到上下文信息。' });
  }

  /** 添加固定上下文 */
  addPin(text: string): void {
    this.pinnedContext.push(text);
  }

  /** 获取所有固定上下文 */
  getPins(): string[] {
    return [...this.pinnedContext];
  }

  /** 移除指定固定上下文 */
  removePin(index: number): boolean {
    if (index < 0 || index >= this.pinnedContext.length) return false;
    this.pinnedContext.splice(index, 1);
    return true;
  }

  /** 清空所有固定上下文 */
  clearPins(): void {
    this.pinnedContext = [];
  }

  /** 设置 API 温度参数 */
  setTemperature(value: number | undefined): void {
    this._temperature = value;
  }

  getTemperature(): number | undefined {
    return this._temperature;
  }

  /** 设置 top_p 参数 */
  setTopP(value: number | undefined): void {
    this._topP = value;
  }

  getTopP(): number | undefined {
    return this._topP;
  }

  /** 设置 max_tokens 覆盖 */
  setMaxTokensOverride(value: number | undefined): void {
    this._maxTokensOverride = value;
  }

  getMaxTokensOverride(): number | undefined {
    return this._maxTokensOverride;
  }

  /** 设置 extended thinking */
  setThinking(value: { type: 'enabled'; budget_tokens: number } | undefined): void {
    this._thinking = value;
  }

  getThinking(): { type: 'enabled'; budget_tokens: number } | undefined {
    return this._thinking;
  }

  /** 恢复对话历史 */
  restoreMessages(messages: MessageParam[]): void {
    this.messages = [...messages];
  }

  /** 保存部分响应（用户取消流式响应时调用） */
  savePartialResponse(partialText: string): void {
    if (!partialText.trim()) return;
    this.messages.push({
      role: 'assistant',
      content: partialText + '\n\n[响应被用户中断]',
    });
  }

  /** 获取当前模型 */
  getModel(): string {
    return this.config.model;
  }

  /** 切换模型 */
  setModel(model: string): void {
    this.config.model = model;
  }

  /** 根据模型自动选择 max_tokens */
  private getMaxTokens(): number {
    const lower = this.config.model.toLowerCase();
    if (lower.includes('opus'))  return 32768;
    if (lower.includes('haiku')) return 8192;
    return 16384;
  }

  /** 压缩对话：智能提取上下文摘要，保留最近几轮对话 */
  compact(): { beforeCount: number; afterCount: number } {
    const beforeCount = this.messages.length;
    if (beforeCount === 0) {
      return { beforeCount: 0, afterCount: 0 };
    }

    const result = smartCompact(this.messages);
    this.messages = result.messages;

    return { beforeCount, afterCount: this.messages.length };
  }

  /** UI 层在用户做出权限决策后调用此方法填入结果 */
  resolvePermission(id: string, decision: 'once' | 'session' | 'deny'): void {
    this.pendingPerms.set(id, decision);
  }

  /** UI 层在用户回答 AskUser 问题后调用此方法 */
  resolveAskUser(id: string, answer: string): void {
    this.pendingAskUser.set(id, answer);
  }

  private waitAskUser(id: string): Promise<string> {
    return new Promise(resolve => {
      const check = () => {
        if (this.pendingAskUser.has(id)) {
          resolve(this.pendingAskUser.get(id)!);
          this.pendingAskUser.delete(id);
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    });
  }

  private waitPermission(id: string): Promise<'once' | 'session' | 'deny'> {
    return new Promise(resolve => {
      const check = () => {
        if (this.pendingPerms.has(id)) {
          resolve(this.pendingPerms.get(id)!);
          this.pendingPerms.delete(id);
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    });
  }

  /** 估算消息的 token 数（粗略：4 字符 ≈ 1 token） */
  estimateTokens(): number {
    let chars = 0;
    for (const msg of this.messages) {
      if (typeof msg.content === 'string') {
        chars += msg.content.length;
      } else if (Array.isArray(msg.content)) {
        chars += JSON.stringify(msg.content).length;
      }
    }
    return Math.ceil(chars / 4);
  }

}
