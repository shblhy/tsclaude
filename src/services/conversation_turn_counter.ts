/**
 * ConversationTurnCounter - 对话轮次计数器
 *
 * 追踪 AI 对话的轮次编号，判断是否为首轮、奇偶轮、
 * 是否达到最大轮次限制。
 */
export class ConversationTurnCounter {
  private turn: number = 0;
  private maxTurns: number | null;

  constructor(maxTurns?: number) {
    this.maxTurns = maxTurns ?? null;
  }

  getTurn(): number { return this.turn; }
  isFirst(): boolean { return this.turn === 0; }
  isEven(): boolean { return this.turn % 2 === 0; }
  isOdd(): boolean { return this.turn % 2 !== 0; }

  increment(): void { this.turn++; }
  reset(): void { this.turn = 0; }

  hasReachedLimit(): boolean {
    if (this.maxTurns === null) return false;
    return this.turn >= this.maxTurns;
  }
}
