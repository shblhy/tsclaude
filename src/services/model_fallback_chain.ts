/**
 * ModelFallbackChain
 *
 * 对应 Claude Code 多模型降级策略。
 * 当主模型遇到限流、上下文超出等问题时，自动降级到备用模型。
 */

export enum FallbackReason {
  RateLimit = 'rate_limit',
  ContextExceeded = 'context_exceeded',
  ModelUnavailable = 'model_unavailable',
  Error = 'error',
}

export interface FallbackEvent {
  from: string;
  to: string;
  reason: FallbackReason;
  timestamp: number;
}

export class ModelFallbackChain {
  private readonly models: string[];
  private index = 0;
  private readonly _history: FallbackEvent[] = [];

  constructor(models: string[]) {
    if (models.length === 0) throw new Error('ModelFallbackChain requires at least one model');
    this.models = [...models];
  }

  /** 当前使用的模型 */
  current(): string {
    return this.models[this.index];
  }

  /** 降级到下一个模型，返回新模型名；若已耗尽则返回 null */
  fallback(reason: FallbackReason): string | null {
    if (this.index >= this.models.length - 1) {
      return null;
    }
    const from = this.models[this.index];
    this.index++;
    const to = this.models[this.index];
    this._history.push({ from, to, reason, timestamp: Date.now() });
    return to;
  }

  /** 是否已耗尽所有备用模型 */
  isExhausted(): boolean {
    return this.index >= this.models.length - 1 && this.models.length > 0
      ? this.remainingCount() === 0
      : false;
  }

  /** 剩余可用的备用模型数量 */
  remainingCount(): number {
    return this.models.length - 1 - this.index;
  }

  /** 降级历史 */
  history(): FallbackEvent[] {
    return [...this._history];
  }

  /** 重置到主模型 */
  reset(): void {
    this.index = 0;
    this._history.length = 0;
  }
}
