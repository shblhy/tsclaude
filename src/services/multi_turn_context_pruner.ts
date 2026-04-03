/**
 * MultiTurnContextPruner
 *
 * 对应 Claude Code 的 normalizeMessagesForAPI 机制：
 * 对多轮对话消息进行修剪，保留关键轮次，移除过期内容，
 * 确保发送给 API 的消息在上下文窗口预算内。
 *
 * 核心策略：
 * 1. 优先保留最近 minRetainTurns 轮的完整对话
 * 2. 按完整轮对（user+assistant）从旧到新逐对移除
 * 3. 统计修剪数量和保留 token 总量
 */

export interface TurnMessage {
  role: 'user' | 'assistant';
  content: string;
  tokenEstimate: number;
}

export interface PrunerOptions {
  /** 上下文窗口最大 token 数 */
  maxTokens: number;
  /** 最少保留最近几轮（user+assistant 算一轮） */
  minRetainTurns: number;
}

export class MultiTurnContextPruner {
  private readonly maxTokens: number;
  private readonly minRetainTurns: number;
  private _pruneCount = 0;
  private _tokenTotal = 0;

  constructor(options: PrunerOptions) {
    this.maxTokens = options.maxTokens;
    this.minRetainTurns = options.minRetainTurns;
  }

  /**
   * 修剪消息列表，使其总 token 数在预算内。
   * 按完整轮对（user+assistant）从旧到新移除。
   * 始终保留最近 minRetainTurns 轮的消息。
   */
  prune(messages: TurnMessage[]): TurnMessage[] {
    this._pruneCount = 0;
    this._tokenTotal = 0;

    if (messages.length === 0) return [];

    // 将消息拆分为 turn 对
    const turns = this.splitIntoTurns(messages);

    // 计算需要强制保留的 turn 数
    const minRetain = Math.min(this.minRetainTurns, turns.length);

    // 先检查是否在预算内
    let totalTokens = messages.reduce((s, m) => s + m.tokenEstimate, 0);
    if (totalTokens <= this.maxTokens) {
      this._tokenTotal = totalTokens;
      return messages;
    }

    // 从旧到新逐对修剪，但保留最后 minRetain 轮
    const mutableTurns = [...turns];
    while (mutableTurns.length > minRetain) {
      const oldest = mutableTurns[0];
      const turnTokens = oldest.reduce((s, m) => s + m.tokenEstimate, 0);
      totalTokens -= turnTokens;
      this._pruneCount += oldest.length;
      mutableTurns.shift();

      if (totalTokens <= this.maxTokens) break;
    }

    const result = mutableTurns.flat();
    this._tokenTotal = result.reduce((s, m) => s + m.tokenEstimate, 0);
    return result;
  }

  /** 将线性消息列表分组为 turn 对（user+assistant 为一对） */
  private splitIntoTurns(messages: TurnMessage[]): TurnMessage[][] {
    const turns: TurnMessage[][] = [];
    let i = 0;
    while (i < messages.length) {
      const turn: TurnMessage[] = [];
      // 收集 user 消息
      if (i < messages.length && messages[i].role === 'user') {
        turn.push(messages[i++]);
      }
      // 收集 assistant 消息
      if (i < messages.length && messages[i].role === 'assistant') {
        turn.push(messages[i++]);
      }
      if (turn.length > 0) turns.push(turn);
    }
    return turns;
  }

  /** 上次 prune() 调用中移除的消息数 */
  pruneCount(): number {
    return this._pruneCount;
  }

  /** 上次 prune() 返回的消息的 token 总数 */
  tokenTotal(): number {
    return this._tokenTotal;
  }

  /** 重置统计数据 */
  reset(): void {
    this._pruneCount = 0;
    this._tokenTotal = 0;
  }
}
