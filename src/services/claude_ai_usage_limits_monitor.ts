export enum UsageLimitStatus {
  WITHIN_LIMIT = 'WITHIN_LIMIT',
  NEAR_LIMIT = 'NEAR_LIMIT',
  LIMIT_HIT = 'LIMIT_HIT',
}

export interface UsageLimitsConfig {
  dailyTokenLimit?: number
  dailyRequestLimit?: number
  nearLimitPct?: number
}

export class ClaudeAiUsageLimitsMonitor {
  private tokensUsed = 0
  private requestsUsed = 0
  private limitHitFired = false
  private limitHitCb: (() => void) | null = null

  private readonly dailyTokenLimit: number
  private readonly dailyRequestLimit: number
  private readonly nearLimitPct: number

  constructor(config: UsageLimitsConfig = {}) {
    this.dailyTokenLimit = config.dailyTokenLimit ?? Infinity
    this.dailyRequestLimit = config.dailyRequestLimit ?? Infinity
    this.nearLimitPct = config.nearLimitPct ?? 80
  }

  recordTokens(count: number): void {
    this.tokensUsed += count
    this._checkLimit()
  }

  recordRequests(count: number): void {
    this.requestsUsed += count
    this._checkLimit()
  }

  dailyTokensUsed(): number {
    return this.tokensUsed
  }

  dailyRequestsUsed(): number {
    return this.requestsUsed
  }

  isLimitHit(): boolean {
    if (this.dailyTokenLimit !== Infinity && this.tokensUsed > this.dailyTokenLimit) return true
    if (this.dailyRequestLimit !== Infinity && this.requestsUsed > this.dailyRequestLimit) return true
    return false
  }

  status(): UsageLimitStatus {
    if (this.isLimitHit()) return UsageLimitStatus.LIMIT_HIT
    const pct = this.usagePct()
    if (pct >= this.nearLimitPct) return UsageLimitStatus.NEAR_LIMIT
    return UsageLimitStatus.WITHIN_LIMIT
  }

  usagePct(): number {
    if (this.dailyTokenLimit === Infinity) return 0
    return (this.tokensUsed / this.dailyTokenLimit) * 100
  }

  remainingTokens(): number {
    if (this.dailyTokenLimit === Infinity) return Infinity
    return Math.max(0, this.dailyTokenLimit - this.tokensUsed)
  }

  onLimitHit(cb: () => void): void {
    this.limitHitCb = cb
  }

  reset(): void {
    this.tokensUsed = 0
    this.requestsUsed = 0
    this.limitHitFired = false
  }

  private _checkLimit(): void {
    if (!this.limitHitFired && this.isLimitHit() && this.limitHitCb) {
      this.limitHitFired = true
      this.limitHitCb()
    }
  }
}
