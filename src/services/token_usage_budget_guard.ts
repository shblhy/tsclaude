/**
 * TokenUsageBudgetGuard - Token 使用预算守卫
 *
 * 对应 Claude Code 的 ContextBudgetAllocator 后置检查层：
 * - 跟踪累计 token 使用量
 * - 接近预算上限时触发警告回调
 * - 超出预算时拒绝新的请求
 */

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface TokenUsageBudgetGuardOptions {
  /** 总预算 token 数 */
  budgetTokens: number;
  /** 警告阈值（0-1，默认 0.9 = 90%） */
  warningThreshold?: number;
  /** 警告回调函数 */
  onWarning?: (message: string) => void;
}

export class TokenUsageBudgetGuard {
  private readonly budget: number;
  private readonly warningThreshold: number;
  private readonly onWarning?: (message: string) => void;
  private _usedTokens = 0;
  private _warningFired = false;

  constructor(opts: TokenUsageBudgetGuardOptions) {
    this.budget = opts.budgetTokens;
    this.warningThreshold = opts.warningThreshold ?? 0.9;
    this.onWarning = opts.onWarning;
  }

  /** 记录一轮 API 调用的 token 使用量 */
  record(usage: TokenUsage): void {
    this._usedTokens += usage.inputTokens + usage.outputTokens;

    if (!this._warningFired && this.onWarning && this.usageRatio >= this.warningThreshold) {
      this._warningFired = true;
      this.onWarning(
        `Token budget warning: used ${this._usedTokens} / ${this.budget} (${Math.round(this.usageRatio * 100)}%)`,
      );
    }
  }

  /** 检查是否可以继续（尚有剩余预算） */
  canProceed(estimatedTokens: number = 0): boolean {
    return this._usedTokens + estimatedTokens <= this.budget;
  }

  /** 已使用的 token 总量 */
  get usedTokens(): number {
    return this._usedTokens;
  }

  /** 剩余 token 数 */
  get remainingTokens(): number {
    return Math.max(0, this.budget - this._usedTokens);
  }

  /** 使用比例（0-1） */
  get usageRatio(): number {
    return this._usedTokens / this.budget;
  }

  /** 是否已耗尽预算 */
  get isExhausted(): boolean {
    return this._usedTokens >= this.budget;
  }

  /** 重置使用量（新会话开始） */
  reset(): void {
    this._usedTokens = 0;
    this._warningFired = false;
  }
}
