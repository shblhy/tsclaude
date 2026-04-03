/**
 * ExtendedThinkingBudgetController - 扩展思考 token 预算控制器
 *
 * 管理 Claude extended thinking 功能的 token 预算，防止超出限制。
 * 对应 Claude Code 中 thinking budget 动态调整逻辑。
 */

export interface ThinkingBudgetOptions {
  maxBudgetTokens: number;
  minBudgetTokens: number;
}

export class ExtendedThinkingBudgetController {
  private readonly max: number;
  private readonly min: number;
  private remaining: number;
  private used: number = 0;

  constructor(options: ThinkingBudgetOptions) {
    this.max = options.maxBudgetTokens;
    this.min = options.minBudgetTokens;
    this.remaining = this.max;
  }

  /** 记录本次请求消耗的 thinking tokens */
  recordUsage(tokens: number): void {
    this.used += tokens;
    this.remaining = Math.max(this.min, this.max - this.used);
  }

  /** 当前剩余预算 */
  currentBudget(): number {
    return this.remaining;
  }

  /** 扩展思考是否仍可用（剩余 > min） */
  isEnabled(): boolean {
    return this.remaining > this.min;
  }

  /** 重置预算至最大值 */
  reset(): void {
    this.used = 0;
    this.remaining = this.max;
  }

  /** 已使用百分比 (0-100) */
  usagePercentage(): number {
    return (this.used / this.max) * 100;
  }

  /** 累计已用 token */
  totalUsed(): number {
    return this.used;
  }

  /** 动态设置当前剩余预算，不超过 max */
  setBudget(tokens: number): void {
    this.remaining = Math.min(tokens, this.max);
    // 同步 used 使统计一致
    this.used = Math.max(0, this.max - this.remaining);
  }

  /** 为下一次请求建议的预算值 */
  budgetForNextRequest(): number {
    return this.isEnabled() ? this.remaining : this.min;
  }
}
