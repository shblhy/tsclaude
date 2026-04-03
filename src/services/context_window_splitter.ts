/**
 * ContextWindowSplitter
 *
 * 对应 Claude Code 的上下文窗口管理中的消息分割逻辑。
 * 将消息历史按 token 预算分为"保留"（recent）和"可压缩"（old）两部分，
 * 供 AutoCompact 引擎决策使用。
 */

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  tokens: number;
}

export interface SplitResult {
  retain: Message[];
  compactable: Message[];
  retainTokens: number;
  compactableTokens: number;
  /** 可压缩部分占总 token 的比例 */
  compressRatio: number;
}

export interface SplitterOptions {
  /** token 预算（保留部分不超过此值） */
  budgetTokens: number;
  /** 最少保留的消息数（默认 1） */
  minRetainCount?: number;
}

export class ContextWindowSplitter {
  private readonly budgetTokens: number;
  private readonly minRetainCount: number;

  constructor(options: SplitterOptions) {
    this.budgetTokens = options.budgetTokens;
    this.minRetainCount = options.minRetainCount ?? 1;
  }

  /**
   * 将消息从尾部（最新）开始，贪婪填充 budget，
   * 超出的老消息放入 compactable。
   */
  split(messages: Message[]): SplitResult {
    if (messages.length === 0) {
      return { retain: [], compactable: [], retainTokens: 0, compactableTokens: 0, compressRatio: 0 };
    }

    const retain: Message[] = [];
    let retainTokens = 0;

    // 从最新消息向前扫描
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      const wouldExceed = retainTokens + msg.tokens > this.budgetTokens;
      const notEnoughRetained = retain.length < this.minRetainCount;

      if (!wouldExceed || notEnoughRetained) {
        retain.unshift(msg);
        retainTokens += msg.tokens;
      } else {
        break;
      }
    }

    // 剩余的为 compactable
    const retainSet = new Set(retain.map((_, i) => messages.indexOf(retain[i])));
    const compactable = messages.filter((m) => !retain.includes(m));
    const compactableTokens = compactable.reduce((s, m) => s + m.tokens, 0);
    const totalTokens = retainTokens + compactableTokens;

    return {
      retain,
      compactable,
      retainTokens,
      compactableTokens,
      compressRatio: totalTokens > 0 ? compactableTokens / totalTokens : 0,
    };
  }
}
