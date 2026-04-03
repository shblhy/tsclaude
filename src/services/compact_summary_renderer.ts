/**
 * 第3层：业务逻辑层 - 压缩摘要渲染器
 *
 * 对应 Claude Code 的 CompactSummary.tsx 组件。
 * 将工具调用、token 使用、成本信息渲染为简洁的单行文本摘要，
 * 用于 /compact 后展示的上下文压缩结果概览。
 */

interface Options {
  /** 最大渲染宽度（字符数），默认 80 */
  maxWidth?: number;
}

export interface ToolEntry {
  name: string;
  input: Record<string, unknown>;
  isError: boolean;
}

export interface TokenSummaryInput {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
}

export interface SessionSummaryInput {
  toolCalls: number;
  userTurns: number;
  totalTokens: number;
  costUsd: number;
}

/** 从工具输入中提取最有意义的展示值 */
function extractDisplayValue(toolName: string, input: Record<string, unknown>): string {
  // 文件操作类：优先展示路径
  const filePath = input['file_path'] ?? input['path'] ?? input['notebook_path'];
  if (typeof filePath === 'string') return filePath;

  // 命令类
  const command = input['command'] ?? input['cmd'];
  if (typeof command === 'string') return command;

  // 搜索类
  const pattern = input['pattern'] ?? input['query'];
  if (typeof pattern === 'string') return String(pattern);

  // 通用回退
  const keys = Object.keys(input);
  if (keys.length > 0 && typeof input[keys[0]] === 'string') {
    return input[keys[0]] as string;
  }
  return '';
}

export class CompactSummaryRenderer {
  private readonly maxWidth: number;

  constructor(options: Options = {}) {
    this.maxWidth = options.maxWidth ?? 80;
  }

  /** 渲染单个工具调用摘要行 */
  renderToolLine(toolName: string, input: Record<string, unknown>, isError: boolean): string {
    const displayVal = extractDisplayValue(toolName, input);
    const maxValLen = this.maxWidth - toolName.length - 10;
    const truncated = displayVal.length > maxValLen
      ? displayVal.slice(0, maxValLen) + '…'
      : displayVal;

    const status = isError ? ' ❌' : '';
    return `${toolName}(${truncated})${status}`;
  }

  /** 渲染工具列表为多行 */
  renderToolList(tools: ToolEntry[]): string {
    return tools.map(t => `  • ${this.renderToolLine(t.name, t.input, t.isError)}`).join('\n');
  }

  /** 渲染 token 使用摘要 */
  renderTokenSummary(usage: TokenSummaryInput): string {
    const parts = [
      `input: ${usage.inputTokens.toLocaleString()}`,
      `output: ${usage.outputTokens.toLocaleString()}`,
    ];
    if (usage.cacheReadTokens !== undefined && usage.cacheReadTokens > 0) {
      parts.push(`cache: ${usage.cacheReadTokens.toLocaleString()}`);
    }
    return `Tokens — ${parts.join(' | ')}`;
  }

  /** 渲染成本摘要（USD） */
  renderCostSummary(costUsd: number): string {
    const formatted = costUsd < 0.01
      ? `$${costUsd.toFixed(4)}`
      : `$${costUsd.toFixed(2)}`;
    return `Cost: ${formatted}`;
  }

  /** 渲染会话整体摘要 */
  renderSessionSummary(s: SessionSummaryInput): string {
    return [
      `Session: ${s.userTurns} turn(s)`,
      `${s.toolCalls} tool call(s)`,
      `${s.totalTokens.toLocaleString()} tokens`,
      this.renderCostSummary(s.costUsd),
    ].join(' | ');
  }
}
