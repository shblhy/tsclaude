/**
 * 第3层：业务逻辑层 - 自动上下文压缩引擎
 *
 * 对应 Claude Code 的 compact.ts（核心压缩逻辑）
 * 当上下文使用率超过阈值时，触发语义压缩（生成摘要替换历史消息）
 */

export interface CompactMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AutoCompactOptions {
  /** 触发压缩的最小消息数，超过则允许压缩（默认 20） */
  thresholdMessages?: number;
  /** 压缩后保留的最近消息数（默认 10） */
  keepRecentMessages?: number;
  /** 上下文使用率阈值（0-1），超过时触发压缩（默认 0.9） */
  contextUsageThreshold?: number;
}

export interface CompactionStats {
  totalMessages: number;
  keptMessages: number;
  compactedMessages: number;
}

export class AutoCompactEngine {
  private readonly _thresholdMessages: number;
  private readonly _keepRecentMessages: number;
  private readonly _contextUsageThreshold: number;

  constructor(options: AutoCompactOptions = {}) {
    this._thresholdMessages = options.thresholdMessages ?? 20;
    this._keepRecentMessages = options.keepRecentMessages ?? 10;
    this._contextUsageThreshold = options.contextUsageThreshold ?? 0.9;
  }

  /**
   * 判断是否应该触发压缩
   * @param messages 当前消息列表
   * @param contextUsageRate 上下文使用率（0-1）
   */
  shouldCompact(messages: CompactMessage[], contextUsageRate: number): boolean {
    if (contextUsageRate >= this._contextUsageThreshold) return true;
    if (messages.length >= this._thresholdMessages) return true;
    return false;
  }

  /**
   * 执行压缩：用摘要消息替换历史消息，保留最近 N 条
   * @param messages 原始消息列表
   * @param summaryText 摘要文本（通常由 Claude API 生成）
   */
  compact(messages: CompactMessage[], summaryText: string): CompactMessage[] {
    const keep = this._keepRecentMessages;
    if (messages.length <= keep) {
      return messages;
    }

    const recentMessages = messages.slice(-keep);
    const compactedCount = messages.length - keep;

    const summaryMessage: CompactMessage = {
      role: 'user',
      content: this.buildSummaryPrefix(messages.length, compactedCount) + '\n\n' + summaryText,
    };

    return [summaryMessage, ...recentMessages];
  }

  /**
   * 计算压缩统计数据
   */
  getCompactionStats(messages: CompactMessage[], keepCount: number): CompactionStats {
    const kept = Math.min(keepCount, messages.length);
    return {
      totalMessages: messages.length,
      keptMessages: kept,
      compactedMessages: messages.length - kept,
    };
  }

  /**
   * 生成标准摘要前缀
   * @param totalMessages 原始消息总数
   * @param compactedMessages 被压缩的消息数
   */
  buildSummaryPrefix(totalMessages: number, compactedMessages: number): string {
    return `[对话历史摘要：原始 ${totalMessages} 条消息中的 ${compactedMessages} 条已被压缩]`;
  }
}
