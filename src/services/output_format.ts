/**
 * 第3层：业务逻辑层 - 输出格式化器
 *
 * 对应 Claude Code 的 --output-format 选项：
 * - text:        默认，只输出纯文本（用于终端）
 * - json:        执行完毕后输出最终结果 JSON（用于脚本解析）
 * - stream-json: 实时 NDJSON 流（用于 SDK / 程序集成）
 *
 * 设计：
 * - OutputFormatter 接收事件（text, toolUse, toolResult, usage, system）
 * - text 模式只累积文本
 * - json 模式累积所有信息，最后输出一个完整 JSON
 * - stream-json 模式每个事件立即输出一行 JSON
 */

export type OutputFormat = 'text' | 'json' | 'stream-json';
export type ResultSubtype = 'success' | 'error_during_execution' | 'error_max_turns';

/** 解析并验证输出格式字符串 */
export function parseOutputFormat(value: string | undefined): OutputFormat {
  if (!value || value === '') return 'text';
  if (value === 'text' || value === 'json' || value === 'stream-json') {
    return value;
  }
  throw new Error(`不支持的输出格式: ${value}，可选值: text, json, stream-json`);
}

/** 根据结果子类型确定进程退出码 */
export function formatExitCode(subtype: ResultSubtype): number {
  switch (subtype) {
    case 'success':                  return 0;
    case 'error_during_execution':   return 1;
    case 'error_max_turns':          return 2;
  }
}

/** 最终结果 JSON 结构 */
export interface FinalResult {
  type: 'result';
  subtype: ResultSubtype;
  result: string;
  session_id: string;
  cost_usd?: number;
  duration_ms?: number;
  usage?: { input_tokens: number; output_tokens: number };
}

/** 输出行回调（stream-json 模式使用） */
type LineWriter = (line: string) => void;

export class OutputFormatter {
  private format: OutputFormat;
  private writer: LineWriter;
  private textParts: string[] = [];
  private sessionId = '';
  private errorSubtype: ResultSubtype = 'success';
  private costUsd?: number;
  private durationMs?: number;
  private totalInputTokens = 0;
  private totalOutputTokens = 0;

  constructor(format: OutputFormat, writer?: LineWriter) {
    this.format = format;
    this.writer = writer ?? (() => {});
  }

  /** 文本块事件 */
  onText(text: string): void {
    this.textParts.push(text);
    if (this.format === 'stream-json') {
      this.emit({
        type: 'assistant',
        message: { role: 'assistant', content: text },
      });
    }
  }

  /** 工具调用事件 */
  onToolUse(name: string, input: Record<string, unknown>, phase: 'start' | 'end', result?: string): void {
    if (this.format === 'stream-json' && phase === 'start') {
      this.emit({
        type: 'assistant',
        message: {
          role: 'assistant',
          content: [{
            type: 'tool_use',
            id: `tool_${Date.now()}`,
            name,
            input,
          }],
        },
      });
    }
  }

  /** 工具结果事件 */
  onToolResult(toolUseId: string, content: string, isError: boolean): void {
    if (this.format === 'stream-json') {
      this.emit({
        type: 'assistant',
        message: {
          role: 'tool',
          content,
          tool_use_id: toolUseId,
          is_error: isError,
        },
      });
    }
  }

  /** token 用量事件 */
  onUsage(inputTokens: number, outputTokens: number, cacheRead?: number, cacheCreation?: number): void {
    this.totalInputTokens += inputTokens;
    this.totalOutputTokens += outputTokens;
    if (this.format === 'stream-json') {
      this.emit({
        type: 'system',
        subtype: 'usage',
        usage: {
          input_tokens: inputTokens,
          output_tokens: outputTokens,
          cache_read_tokens: cacheRead ?? 0,
          cache_creation_tokens: cacheCreation ?? 0,
        },
      });
    }
  }

  /** 系统消息事件 */
  onSystem(subtype: string, data: Record<string, unknown> = {}): void {
    if (this.format === 'stream-json') {
      this.emit({ type: 'system', subtype, ...data });
    }
  }

  /** 权限请求事件 */
  onPermissionRequest(id: string, tool: string, description: string): void {
    if (this.format === 'stream-json') {
      this.emit({
        type: 'system',
        subtype: 'permission_request',
        permission: { id, tool, description },
      });
    }
  }

  setSessionId(id: string): void { this.sessionId = id; }
  setError(subtype: ResultSubtype): void { this.errorSubtype = subtype; }
  setCost(usd: number): void { this.costUsd = usd; }
  setDuration(ms: number): void { this.durationMs = ms; }
  setUsage(inputTokens: number, outputTokens: number): void {
    this.totalInputTokens = inputTokens;
    this.totalOutputTokens = outputTokens;
  }

  /** text 模式：获取纯文本结果 */
  getTextResult(): string {
    return this.textParts.join('');
  }

  /** json 模式：获取最终 JSON 结果 */
  getFinalJson(): FinalResult {
    const result: FinalResult = {
      type: 'result',
      subtype: this.errorSubtype,
      result: this.textParts.join(''),
      session_id: this.sessionId,
    };
    if (this.costUsd !== undefined) result.cost_usd = this.costUsd;
    if (this.durationMs !== undefined) result.duration_ms = this.durationMs;
    if (this.totalInputTokens > 0 || this.totalOutputTokens > 0) {
      result.usage = {
        input_tokens: this.totalInputTokens,
        output_tokens: this.totalOutputTokens,
      };
    }
    return result;
  }

  /** stream-json 模式：输出最终 result 行并完成 */
  finish(): void {
    if (this.format === 'stream-json') {
      this.emit(this.getFinalJson());
    }
  }

  /** 输出一行 JSON */
  private emit(data: Record<string, unknown>): void {
    this.writer(JSON.stringify(data));
  }
}
