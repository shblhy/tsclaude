/**
 * CircuitBreaker - 断路器模式
 *
 * 三种状态：
 * - CLOSED（正常）：请求正常通过
 * - OPEN（断开）：请求直接失败
 * - HALF_OPEN（半开）：允许试探请求
 */

export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export interface CircuitBreakerOptions {
  /** 触发断路的失败次数阈值 */
  failureThreshold: number;
  /** 断路器恢复等待时间（毫秒） */
  recoveryTimeout: number;
  /** 半开状态下允许试探的最大请求数 */
  halfOpenMaxRequests?: number;
}

export class CircuitBreaker {
  private state: CircuitState = "CLOSED";
  private failureCount = 0;
  private successCount = 0;
  private lastFailureTime = 0;
  private readonly failureThreshold: number;
  private readonly recoveryTimeout: number;
  private readonly halfOpenMaxRequests: number;

  constructor(options: CircuitBreakerOptions) {
    this.failureThreshold = options.failureThreshold;
    this.recoveryTimeout = options.recoveryTimeout;
    this.halfOpenMaxRequests = options.halfOpenMaxRequests ?? 1;
  }

  /** 执行受断路器保护的函数 */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    this.updateState();

    if (this.state === "OPEN") {
      throw new Error("CircuitBreaker is OPEN");
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure();
      throw err;
    }
  }

  getState(): CircuitState {
    this.updateState();
    return this.state;
  }

  getFailureCount(): number {
    return this.failureCount;
  }

  reset(): void {
    this.state = "CLOSED";
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = 0;
  }

  private updateState(): void {
    if (
      this.state === "OPEN" &&
      Date.now() - this.lastFailureTime >= this.recoveryTimeout
    ) {
      this.state = "HALF_OPEN";
      this.successCount = 0;
    }
  }

  private onSuccess(): void {
    if (this.state === "HALF_OPEN") {
      this.successCount++;
      if (this.successCount >= this.halfOpenMaxRequests) {
        this.state = "CLOSED";
        this.failureCount = 0;
        this.successCount = 0;
      }
    } else {
      this.failureCount = 0;
    }
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    if (
      this.state === "HALF_OPEN" ||
      this.failureCount >= this.failureThreshold
    ) {
      this.state = "OPEN";
    }
  }
}
