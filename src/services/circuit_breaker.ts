/**
 * 第3层：服务层 - 熔断器
 *
 * 防止级联故障的保护机制：
 * - closed: 正常执行
 * - open: 快速失败，拒绝请求
 * - half-open: 尝试恢复
 */

export type CircuitState = 'closed' | 'open' | 'half-open';

export interface CircuitBreakerOptions {
  threshold?: number;
  resetTimeout?: number;
}

export class CircuitBreaker {
  private state: CircuitState = 'closed';
  private failureCount = 0;
  private threshold: number;
  private resetTimeout: number;
  private openedAt: number | null = null;

  constructor(options: CircuitBreakerOptions = {}) {
    this.threshold = options.threshold ?? 5;
    this.resetTimeout = options.resetTimeout ?? 60000;
  }

  getState(): CircuitState {
    if (this.state === 'open' && this.openedAt) {
      if (Date.now() - this.openedAt >= this.resetTimeout) {
        this.state = 'half-open';
        this.openedAt = null;
      }
    }
    return this.state;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    const currentState = this.getState();

    if (currentState === 'open') {
      throw new Error('Circuit breaker is open');
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;
    if (this.state === 'half-open') {
      this.state = 'closed';
    }
  }

  private onFailure(): void {
    this.failureCount++;
    if (this.failureCount >= this.threshold) {
      this.state = 'open';
      this.openedAt = Date.now();
    }
  }

  reset(): void {
    this.state = 'closed';
    this.failureCount = 0;
    this.openedAt = null;
  }
}
