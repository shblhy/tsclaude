/**
 * 第3层：业务逻辑层 - 速率限制追踪器
 *
 * 追踪 Anthropic API 的速率限制状态：
 * - 请求配额和 token 配额
 * - 429 (Too Many Requests) 事件
 * - 预测安全的请求时机
 * - 格式化状态显示
 */

/** 速率限制信息（从 API 响应头解析） */
export interface RateLimitInfo {
  requestsRemaining: number;
  requestsLimit: number;
  tokensRemaining: number;
  tokensLimit: number;
  resetAtMs: number;
}

export class RateLimitTracker {
  private _info: RateLimitInfo | undefined;
  private _429Count = 0;
  private _429RetryAfterMs = 0;
  private _429Timestamp = 0;

  /** 更新速率限制信息（从 API 响应头） */
  update(info: RateLimitInfo): void {
    this._info = { ...info };
  }

  /** 记录 429 事件 */
  record429(retryAfterMs: number): void {
    this._429Count++;
    this._429RetryAfterMs = retryAfterMs;
    this._429Timestamp = Date.now();
  }

  /** 获取当前限速信息 */
  getInfo(): RateLimitInfo | undefined {
    return this._info ? { ...this._info } : undefined;
  }

  /** 是否处于限速状态 */
  isLimited(): boolean {
    // 429 限速中
    if (this._429Timestamp > 0) {
      const elapsed = Date.now() - this._429Timestamp;
      if (elapsed < this._429RetryAfterMs) return true;
    }

    // 配额用尽且未到重置时间
    if (this._info) {
      const now = Date.now();
      if (now < this._info.resetAtMs) {
        if (this._info.requestsRemaining <= 0 || this._info.tokensRemaining <= 0) {
          return true;
        }
      }
    }

    return false;
  }

  /** 需要等待的毫秒数（0 表示可以立即请求） */
  getWaitMs(): number {
    // 429 等待
    if (this._429Timestamp > 0) {
      const remaining = this._429RetryAfterMs - (Date.now() - this._429Timestamp);
      if (remaining > 0) return remaining;
    }

    // 配额等待
    if (this._info) {
      const now = Date.now();
      if (now < this._info.resetAtMs) {
        if (this._info.requestsRemaining <= 0 || this._info.tokensRemaining <= 0) {
          return this._info.resetAtMs - now;
        }
      }
    }

    return 0;
  }

  /** 是否接近限速阈值 */
  isNearLimit(threshold: number = 0.1): boolean {
    if (!this._info) return false;
    const requestRatio = this._info.requestsRemaining / this._info.requestsLimit;
    const tokenRatio = this._info.tokensRemaining / this._info.tokensLimit;
    return requestRatio < threshold || tokenRatio < threshold;
  }

  /** 获取 429 事件计数 */
  get429Count(): number {
    return this._429Count;
  }

  /** 请求使用率（百分比） */
  requestUsagePercent(): number {
    if (!this._info || this._info.requestsLimit === 0) return 0;
    return Math.round(((this._info.requestsLimit - this._info.requestsRemaining) / this._info.requestsLimit) * 100);
  }

  /** Token 使用率（百分比） */
  tokenUsagePercent(): number {
    if (!this._info || this._info.tokensLimit === 0) return 0;
    return Math.round(((this._info.tokensLimit - this._info.tokensRemaining) / this._info.tokensLimit) * 100);
  }

  /** 重置所有状态 */
  reset(): void {
    this._info = undefined;
    this._429Count = 0;
    this._429RetryAfterMs = 0;
    this._429Timestamp = 0;
  }

  /** 格式化状态 */
  formatStatus(): string {
    if (!this._info) {
      return '速率限制：无信息（未收到 API 限速头）';
    }

    const lines: string[] = [];
    lines.push('速率限制状态:');
    lines.push(`  请求: ${this._info.requestsRemaining}/${this._info.requestsLimit} (使用 ${this.requestUsagePercent()}%)`);
    lines.push(`  Token: ${this._info.tokensRemaining.toLocaleString()}/${this._info.tokensLimit.toLocaleString()} (使用 ${this.tokenUsagePercent()}%)`);

    const resetIn = Math.max(0, this._info.resetAtMs - Date.now());
    if (resetIn > 0) {
      lines.push(`  重置: ${Math.ceil(resetIn / 1000)}s 后`);
    }

    if (this._429Count > 0) {
      lines.push(`  429 次数: ${this._429Count}`);
    }

    if (this.isLimited()) {
      lines.push(`  状态: 受限中，需等待 ${Math.ceil(this.getWaitMs() / 1000)}s`);
    } else if (this.isNearLimit()) {
      lines.push('  状态: 接近限速阈值');
    } else {
      lines.push('  状态: 正常');
    }

    return lines.join('\n');
  }
}
