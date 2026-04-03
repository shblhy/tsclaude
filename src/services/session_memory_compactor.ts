/**
 * SessionMemoryCompactor - 会话内存紧凑压缩器
 *
 * 对应 Claude Code 三级压缩策略的第二级：Session Memory Compact
 * 在 Auto Compact（语义摘要）后仍上下文紧张时，执行基于模板的轻量压缩：
 * - 保留最近 N 条消息（滑动窗口）
 * - 将早期消息替换为简短摘要占位符
 * - 释放 20-30% 的上下文空间
 *
 * 与 Auto Compact 的区别：
 * - Auto Compact：调用 Claude API 生成语义摘要（重量级）
 * - Session Memory Compact：纯本地截断 + 摘要占位（轻量级）
 */

/** 消息角色 */
export type MessageRole = 'user' | 'assistant' | 'system';

/** 压缩消息 */
export interface CompactionMessage {
  role: MessageRole;
  content: string;
  tokenCount?: number;
  /** 标记为摘要占位符 */
  isSummary?: boolean;
}

/** 压缩输入 */
export interface CompactionInput {
  /** 当前消息列表 */
  messages: CompactionMessage[];
  /** 最大消息数量限制 */
  maxMessages: number;
  /** 当前上下文使用率（0-1） */
  usageRatio: number;
}

/** 压缩结果 */
export interface CompactionResult {
  /** 是否执行了压缩 */
  compacted: boolean;
  /** 压缩后的消息列表 */
  messages: CompactionMessage[];
  /** 释放的 token 数量估算 */
  tokensFreed: number;
}

/** 压缩统计 */
export interface CompactionStats {
  compactionCount: number;
  totalTokensFreed: number;
}

/** 配置选项 */
export interface SessionMemoryCompactorOptions {
  /** 触发压缩的使用率阈值（默认 0.8） */
  threshold?: number;
  /** 压缩后最少保留的消息数量（默认 4） */
  minKeep?: number;
  /** 压缩后目标保留的消息比例（默认 0.5） */
  keepRatio?: number;
}

/**
 * SessionMemoryCompactor
 *
 * 轻量级滑动窗口压缩，保留最近消息并插入摘要占位符。
 */
export class SessionMemoryCompactor {
  private readonly threshold: number;
  private readonly minKeep: number;
  private readonly keepRatio: number;
  private stats: CompactionStats = { compactionCount: 0, totalTokensFreed: 0 };

  constructor(options: SessionMemoryCompactorOptions = {}) {
    this.threshold = options.threshold ?? 0.8;
    this.minKeep = options.minKeep ?? 4;
    this.keepRatio = options.keepRatio ?? 0.5;
  }

  /**
   * 判断当前是否需要压缩
   */
  shouldCompact(usageRatio: number): boolean {
    return usageRatio >= this.threshold;
  }

  /**
   * 对消息列表执行轻量级压缩
   */
  compact(input: CompactionInput): CompactionResult {
    const { messages, usageRatio } = input;

    // 不需要压缩时直接返回
    if (!this.shouldCompact(usageRatio) || messages.length <= this.minKeep) {
      return { compacted: false, messages, tokensFreed: 0 };
    }

    // 计算保留数量（取 keepRatio 和 minKeep 的较大值）
    const targetKeep = Math.max(
      this.minKeep,
      Math.floor(messages.length * this.keepRatio)
    );

    // 分割：早期消息（压缩）+ 最近消息（保留）
    const toCompress = messages.slice(0, messages.length - targetKeep);
    const toKeep = messages.slice(messages.length - targetKeep);

    if (toCompress.length === 0) {
      return { compacted: false, messages, tokensFreed: 0 };
    }

    // 计算释放的 token 数
    const tokensFreed = this.estimateTokens(toCompress);

    // 生成摘要占位符
    const summaryMessage = this.buildSummaryPlaceholder(toCompress);

    // 组合结果：摘要 + 最近消息
    const compactedMessages: CompactionMessage[] = [summaryMessage, ...toKeep];

    // 更新统计
    this.stats.compactionCount++;
    this.stats.totalTokensFreed += tokensFreed;

    return {
      compacted: true,
      messages: compactedMessages,
      tokensFreed,
    };
  }

  /**
   * 获取压缩统计信息
   */
  getStats(): CompactionStats {
    return { ...this.stats };
  }

  // ── 私有方法 ──────────────────────────────────────────────────────────

  /** 生成摘要占位符消息 */
  private buildSummaryPlaceholder(messages: CompactionMessage[]): CompactionMessage {
    const count = messages.length;
    const userCount = messages.filter(m => m.role === 'user').length;
    const assistantCount = messages.filter(m => m.role === 'assistant').length;

    const content =
      `[Session Memory Compacted: ${count} earlier messages summarized. ` +
      `${userCount} user turns, ${assistantCount} assistant turns. ` +
      `Context window space has been freed for continued conversation.]`;

    return {
      role: 'user',
      content,
      isSummary: true,
      tokenCount: Math.ceil(content.length / 4),
    };
  }

  /** 估算消息列表的总 token 数 */
  private estimateTokens(messages: CompactionMessage[]): number {
    return messages.reduce((sum, m) => {
      return sum + (m.tokenCount ?? Math.ceil(m.content.length / 4));
    }, 0);
  }
}
