export class BashTimeoutEnforcer {
  private maxTimeout: number;
  private defaultTimeout: number;

  constructor(maxTimeout = Infinity, defaultTimeout = 30000) {
    this.maxTimeout = maxTimeout;
    this.defaultTimeout = defaultTimeout;
  }

  isValidTimeout(ms: number): boolean {
    if (ms <= 0) return false;
    if (this.maxTimeout !== Infinity && ms > this.maxTimeout) return false;
    return true;
  }

  clampTimeout(ms: number): number {
    if (ms <= 0) return this.defaultTimeout;
    if (this.maxTimeout !== Infinity && ms > this.maxTimeout) return this.maxTimeout;
    return ms;
  }

  getDefaultTimeout(): number {
    return this.defaultTimeout;
  }

  formatTimeout(ms: number): string {
    if (ms >= 60000 && ms % 60000 === 0) return `${ms / 60000}m`;
    if (ms >= 1000 && ms % 1000 === 0) return `${ms / 1000}s`;
    return `${ms}ms`;
  }

  hasTimedOut(startTime: number, timeoutMs: number): boolean {
    return Date.now() - startTime >= timeoutMs;
  }
}
