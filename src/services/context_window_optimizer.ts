/**
 * ContextWindowOptimizer - 上下文窗口优化器
 *
 * 在有限token预算内优化消息历史，策略：
 * - 始终保留系统消息
 * - 从最旧的消息开始删除
 * - 单条超长消息内容截断
 */

export enum MessageRole {
  System = 'system',
  User = 'user',
  Assistant = 'assistant',
}

export interface Message {
  role: MessageRole;
  content: string;
}

export interface OptimizeResult {
  messages: Message[];
  usedTokens: number;
  removedCount: number;
  compressionRatio: number;
}

export interface OptimizerOptions {
  maxTokens: number;
  /** chars per token approximation */
  charsPerToken?: number;
}

export class ContextWindowOptimizer {
  private maxTokens: number;
  private charsPerToken: number;

  constructor(options: OptimizerOptions) {
    this.maxTokens = options.maxTokens;
    this.charsPerToken = options.charsPerToken ?? 4;
  }

  estimateTokens(text: string): number {
    return Math.ceil(text.length / this.charsPerToken);
  }

  optimize(messages: Message[]): OptimizeResult {
    if (messages.length === 0) {
      return { messages: [], usedTokens: 0, removedCount: 0, compressionRatio: 1 };
    }

    const originalCount = messages.length;

    // Separate system messages and non-system messages
    const systemMessages = messages.filter(m => m.role === MessageRole.System);
    const nonSystemMessages = messages.filter(m => m.role !== MessageRole.System);

    // Calculate tokens used by system messages
    const systemTokens = systemMessages.reduce((sum, m) => sum + this.estimateTokens(m.content), 0);
    let remaining = this.maxTokens - systemTokens;

    // If even system messages exceed budget, truncate them (shouldn't happen in practice)
    if (remaining < 0) remaining = 0;

    // Build non-system message list from newest to oldest
    const selected: Message[] = [];
    let usedNonSystem = 0;

    for (let i = nonSystemMessages.length - 1; i >= 0; i--) {
      const msg = nonSystemMessages[i];
      let content = msg.content;
      const tokens = this.estimateTokens(content);

      if (usedNonSystem + tokens <= remaining) {
        selected.unshift(msg);
        usedNonSystem += tokens;
      } else {
        // Try to fit by truncating content
        const availableChars = (remaining - usedNonSystem) * this.charsPerToken;
        if (availableChars > 20 && selected.length === 0) {
          // Only truncate if this is the last resort message
          content = content.slice(0, availableChars);
          selected.unshift({ ...msg, content });
          usedNonSystem += this.estimateTokens(content);
        }
        break;
      }
    }

    const result = [...systemMessages, ...selected];
    const usedTokens = systemTokens + usedNonSystem;
    const removedCount = originalCount - result.length;
    const compressionRatio = originalCount === 0 ? 1 : result.length / originalCount;

    return { messages: result, usedTokens, removedCount, compressionRatio };
  }
}
