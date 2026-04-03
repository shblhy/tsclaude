/**
 * MicroCompactor - 微型上下文压缩器（第三级压缩）
 *
 * 对应 Claude Code 三级压缩策略的第三级：Micro Compact
 * 通过时间间隔定期触发，清理过期的工具执行结果，
 * 持续微调上下文占用（释放 5-10%）。
 *
 * 与其他压缩级别的关系：
 * - Auto Compact（第一级）：API 语义摘要，释放 60-80%
 * - Session Memory Compact（第二级）：滑动窗口截断，释放 20-30%
 * - Micro Compact（第三级）：定期清理工具结果，释放 5-10%
 */

/** 消息角色 */
export type MessageRole = 'user' | 'assistant' | 'system' | 'tool_result';

/** 带时间戳的消息 */
export interface TimestampedMessage {
  role: MessageRole;
  content: string;
  timestamp: number;
  toolName?: string;
  /** 是否已被微压缩截断 */
  microCompacted?: boolean;
}

/** 微压缩结果 */
export interface MicroCompactionResult {
  messages: TimestampedMessage[];
  /** 被截断/清理的工具结果数量 */
  pruned: number;
  /** 估算释放的 token 数 */
  tokensFreed: number;
}

/** 微压缩统计 */
export interface MicroCompactorStats {
  runCount: number;
  totalTokensFreed: number;
  totalPruned: number;
}

/** 配置选项 */
export interface MicroCompactorOptions {
  /** 工具结果最长保留时间（毫秒，默认 5 分钟） */
  maxToolResultAge?: number;
  /** 触发间隔（毫秒，默认 2 分钟） */
  triggerIntervalMs?: number;
  /** 截断后保留的内容最大长度（字符，默认 200） */
  keepChars?: number;
}

/**
 * MicroCompactor
 */
export class MicroCompactor {
  private readonly maxToolResultAge: number;
  private readonly triggerIntervalMs: number;
  private readonly keepChars: number;
  private stats: MicroCompactorStats = {
    runCount: 0,
    totalTokensFreed: 0,
    totalPruned: 0,
  };

  constructor(options: MicroCompactorOptions = {}) {
    this.maxToolResultAge = options.maxToolResultAge ?? 5 * 60 * 1000;
    this.triggerIntervalMs = options.triggerIntervalMs ?? 2 * 60 * 1000;
    this.keepChars = options.keepChars ?? 200;
  }

  /**
   * 对消息列表执行微型压缩
   * 清理超过最大年龄的工具结果内容
   */
  compact(messages: TimestampedMessage[]): MicroCompactionResult {
    const now = Date.now();
    let pruned = 0;
    let tokensFreed = 0;

    const compacted = messages.map(msg => {
      // 只处理工具结果消息
      if (msg.role !== 'tool_result') return msg;
      // 只处理未被压缩且超龄的消息
      if (msg.microCompacted) return msg;
      const age = now - msg.timestamp;
      if (age < this.maxToolResultAge) return msg;

      // 截断内容
      const originalLen = msg.content.length;
      const kept = msg.content.slice(0, this.keepChars);
      const removed = originalLen - this.keepChars;
      const truncatedContent = `${kept}\n[truncated] (${removed} chars removed by micro-compaction)`;

      const charsRemoved = originalLen - truncatedContent.length;
      const tokensEstimate = Math.ceil(charsRemoved / 4);

      pruned++;
      tokensFreed += tokensEstimate;

      return {
        ...msg,
        content: truncatedContent,
        microCompacted: true,
      };
    });

    this.stats.runCount++;
    this.stats.totalTokensFreed += tokensFreed;
    this.stats.totalPruned += pruned;

    return { messages: compacted, pruned, tokensFreed };
  }

  /**
   * 判断是否应该触发微压缩
   * @param lastRunAt 上次运行的时间戳（0 表示从未运行）
   * @param now 当前时间戳
   */
  shouldTrigger(lastRunAt: number, now: number): boolean {
    if (lastRunAt === 0) return true;
    return now - lastRunAt >= this.triggerIntervalMs;
  }

  /**
   * 获取统计信息
   */
  getStats(): MicroCompactorStats {
    return { ...this.stats };
  }
}
