import { describe, it, expect } from 'bun:test';
import { RetryStrategy } from './retry_strategy.js';

describe('RetryStrategy', () => {
  it('should calculate exponential backoff delay', () => {
    const strategy = new RetryStrategy();
    expect(strategy.getDelay(0)).toBe(1000);
    expect(strategy.getDelay(1)).toBe(2000);
    expect(strategy.getDelay(2)).toBe(4000);
  });

  it('should respect max delay', () => {
    const strategy = new RetryStrategy(1000, 5000);
    expect(strategy.getDelay(10)).toBeLessThanOrEqual(5000);
  });

  it('should determine if error is retryable', () => {
    const strategy = new RetryStrategy();
    expect(strategy.isRetryable({ status: 429 })).toBe(true);
    expect(strategy.isRetryable({ status: 500 })).toBe(true);
    expect(strategy.isRetryable({ status: 400 })).toBe(false);
  });

  it('should check if max attempts reached', () => {
    const strategy = new RetryStrategy(1000, 10000, 3);
    expect(strategy.shouldRetry(0)).toBe(true);
    expect(strategy.shouldRetry(2)).toBe(true);
    expect(strategy.shouldRetry(3)).toBe(false);
  });
});
