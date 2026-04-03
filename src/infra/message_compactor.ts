/**
 * MessageCompactor - 消息压缩器
 *
 * 对应 Claude Code 的 src/services/compact/autoCompact.ts
 * 当对话历史过长时自动压缩，保留重要信息
 */

import { TokenCounter } from './token_counter.js';

export interface Message {
  role: string;
  content: string | any[];
}

export interface CompactOptions {
  maxTokens: number;
  threshold?: number;  // 触发压缩的阈值（0-1），默认 0.8
  keepRecent?: number; // 保留最近 N 条消息，默认 5
}

export class MessageCompactor {
  private tokenCounter = new TokenCounter();
  private options: Required<CompactOptions>;

  constructor(options: CompactOptions) {
    this.options = {
      threshold: 0.8,
      keepRecent: 5,
      ...options
    };
  }

  /**
   * 压缩消息数组
   */
  compact(messages: Message[]): Message[] {
    const currentTokens = this.estimateTokens(messages);
    const threshold = this.options.maxTokens * this.options.threshold;

    if (currentTokens < threshold) {
      return messages;
    }

    return this.performCompaction(messages);
  }

  /**
   * 估算消息的 token 数量
   */
  estimateTokens(messages: Message[]): number {
    return this.tokenCounter.countMessages(messages);
  }

  /**
   * 执行压缩
   */
  private performCompaction(messages: Message[]): Message[] {
    const systemMessages = messages.filter(m => m.role === 'system');
    const nonSystemMessages = messages.filter(m => m.role !== 'system');

    const keepCount = Math.min(this.options.keepRecent, nonSystemMessages.length);
    const recentMessages = nonSystemMessages.slice(-keepCount);
    const oldMessages = nonSystemMessages.slice(0, -keepCount);

    const result: Message[] = [...systemMessages];

    if (oldMessages.length > 0) {
      result.push({
        role: 'system',
        content: `[Previous ${oldMessages.length} messages compacted to save context]`
      });
    }

    result.push(...recentMessages);
    return result;
  }
}
