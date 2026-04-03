/**
 * 第3层：业务逻辑层 - 对话摘要生成器
 *
 * 从 Anthropic API 格式的对话历史中提取结构化摘要：
 * - 用户请求列表
 * - 工具调用记录（名称、参数）
 * - 文件读取/修改列表
 * - 工具调用计数
 * - 错误计数
 *
 * 用于 /summarize 命令展示会话活动概览。
 */
import type { MessageParam } from '@anthropic-ai/sdk/resources.js';

/** 工具调用摘要 */
export interface ToolCallDigest {
  name: string;
  args: Record<string, unknown>;
}

/** 对话摘要 */
export interface ConversationDigest {
  totalTurns: number;
  userRequestCount: number;
  userRequests: string[];
  toolCalls: ToolCallDigest[];
  filesRead: string[];
  filesModified: string[];
  errorCount: number;
}

/** 写操作工具名集合 */
const WRITE_TOOLS = new Set(['Write', 'Edit', 'NotebookEdit']);

/** 文件路径参数名 */
const FILE_PATH_KEYS = ['file_path', 'path', 'notebook_path'];

export interface ConversationSummarizerOptions {
  maxLength?: number;
}

export interface ConversationStats {
  userMessages: number;
  assistantMessages: number;
  totalMessages: number;
  estimatedTokens: number;
}

export class ConversationSummarizer {
  private readonly maxLength: number;

  constructor(options: ConversationSummarizerOptions = {}) {
    this.maxLength = options.maxLength ?? 2000;
  }

  /** 生成对话文本摘要（实例方法） */
  summarize(messages: Array<{ role: string; content: string }>): string {
    if (messages.length === 0) return 'No messages';

    const parts: string[] = [];
    for (const msg of messages) {
      const prefix = msg.role;
      const text = msg.content.length > 200 ? msg.content.slice(0, 200) + '...' : msg.content;
      parts.push(`${prefix}: ${text}`);
    }

    const result = parts.join('\n');
    if (result.length <= this.maxLength) return result;
    return result.slice(0, this.maxLength) + '...';
  }

  /** 提取关键主题词（实例方法） */
  extractTopics(messages: Array<{ role: string; content: string }>): string[] {
    const stopWords = new Set(['a', 'an', 'the', 'is', 'are', 'was', 'be', 'to', 'for', 'in', 'of', 'and', 'or', 'i', 'will', 'you', 'it']);
    const freq = new Map<string, number>();
    for (const msg of messages) {
      const words = msg.content.toLowerCase().match(/[a-z]+/g) ?? [];
      for (const w of words) {
        if (w.length >= 4 && !stopWords.has(w)) {
          freq.set(w, (freq.get(w) ?? 0) + 1);
        }
      }
    }
    return [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([w]) => w);
  }

  /** 统计消息数据（实例方法） */
  getStats(messages: Array<{ role: string; content: string }>): ConversationStats {
    let userMessages = 0;
    let assistantMessages = 0;
    let totalChars = 0;
    for (const msg of messages) {
      totalChars += msg.content.length;
      if (msg.role === 'user') userMessages++;
      else assistantMessages++;
    }
    return {
      userMessages,
      assistantMessages,
      totalMessages: messages.length,
      estimatedTokens: Math.ceil(totalChars / 4),
    };
  }

  /** 从消息历史生成结构化摘要 */
  static digest(messages: MessageParam[]): ConversationDigest {
    const userRequests: string[] = [];
    const toolCalls: ToolCallDigest[] = [];
    const filesRead = new Set<string>();
    const filesModified = new Set<string>();
    let errorCount = 0;

    for (const msg of messages) {
      // 提取用户文本请求（忽略 tool_result 类型的 user 消息）
      if (msg.role === 'user' && typeof msg.content === 'string') {
        const trimmed = msg.content.trim();
        if (trimmed.length > 0) {
          userRequests.push(trimmed.length > 120 ? trimmed.slice(0, 120) + '...' : trimmed);
        }
      }

      // 提取工具调用（从 assistant 消息的 content 数组）
      if (msg.role === 'assistant' && Array.isArray(msg.content)) {
        for (const block of msg.content as any[]) {
          if (block.type === 'tool_use') {
            const name = block.name as string;
            const args = (block.input ?? {}) as Record<string, unknown>;
            toolCalls.push({ name, args });

            // 追踪文件操作
            const filePath = extractFilePath(args);
            if (filePath) {
              if (WRITE_TOOLS.has(name)) {
                filesModified.add(filePath);
              } else if (name === 'Read') {
                filesRead.add(filePath);
              }
            }
          }
        }
      }

      // 统计错误（从 tool_result 的 is_error 标记）
      if (msg.role === 'user' && Array.isArray(msg.content)) {
        for (const block of msg.content as any[]) {
          if (block.type === 'tool_result' && block.is_error) {
            errorCount++;
          }
        }
      }
    }

    return {
      totalTurns: messages.length,
      userRequestCount: userRequests.length,
      userRequests,
      toolCalls,
      filesRead: [...filesRead],
      filesModified: [...filesModified],
      errorCount,
    };
  }

  /** 统计每个工具的调用次数 */
  static toolCallCounts(messages: MessageParam[]): Map<string, number> {
    const counts = new Map<string, number>();
    const { toolCalls } = this.digest(messages);
    for (const tc of toolCalls) {
      counts.set(tc.name, (counts.get(tc.name) ?? 0) + 1);
    }
    return counts;
  }

  /** 格式化为人类可读的摘要文本 */
  static formatDigest(messages: MessageParam[]): string {
    const d = this.digest(messages);
    const lines: string[] = [];

    lines.push(`会话摘要（${d.totalTurns} 轮对话，${d.userRequestCount} 个用户请求）`);
    lines.push('');

    // 用户请求
    if (d.userRequests.length > 0) {
      lines.push('用户请求:');
      for (const req of d.userRequests) {
        lines.push(`  - ${req}`);
      }
      lines.push('');
    }

    // 工具调用统计
    if (d.toolCalls.length > 0) {
      const counts = new Map<string, number>();
      for (const tc of d.toolCalls) {
        counts.set(tc.name, (counts.get(tc.name) ?? 0) + 1);
      }
      lines.push(`工具调用（共 ${d.toolCalls.length} 次）:`);
      const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
      for (const [name, count] of sorted) {
        lines.push(`  ${name}: ${count} 次`);
      }
      lines.push('');
    }

    // 文件修改
    if (d.filesModified.length > 0) {
      lines.push('修改的文件:');
      for (const f of d.filesModified) {
        lines.push(`  - ${f}`);
      }
      lines.push('');
    }

    // 读取的文件
    if (d.filesRead.length > 0) {
      lines.push('读取的文件:');
      for (const f of d.filesRead) {
        lines.push(`  - ${f}`);
      }
      lines.push('');
    }

    // 错误
    if (d.errorCount > 0) {
      lines.push(`错误次数: ${d.errorCount}`);
    }

    return lines.join('\n');
  }
}

/** 从工具参数中提取文件路径 */
function extractFilePath(args: Record<string, unknown>): string | undefined {
  for (const key of FILE_PATH_KEYS) {
    if (typeof args[key] === 'string') {
      return args[key] as string;
    }
  }
  return undefined;
}
