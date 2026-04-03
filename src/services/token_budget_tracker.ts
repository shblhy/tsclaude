/**
 * TokenBudgetTracker - Token 预算追踪器
 *
 * 追踪 AI 请求中的 token 使用量，防止超出预算。
 * 支持消耗记录、余量查询、重置、使用率计算。
 */
export class TokenBudgetTracker {
  private budget: number;
  private used: number = 0;

  constructor(budget: number) {
    this.budget = budget;
  }

  getBudget(): number {
    return this.budget;
  }

  getUsed(): number {
    return this.used;
  }

  getRemaining(): number {
    return this.budget - this.used;
  }

  isExhausted(): boolean {
    return this.used >= this.budget;
  }

  consume(tokens: number): void {
    if (this.used + tokens > this.budget) {
      throw new Error(`Token budget exceeded: tried to consume ${tokens}, remaining ${this.getRemaining()}`);
    }
    this.used += tokens;
  }

  reset(): void {
    this.used = 0;
  }

  getUsagePercentage(): number {
    if (this.budget === 0) return 100;
    return (this.used / this.budget) * 100;
  }
}
