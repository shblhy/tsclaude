/**
 * TDD: AutoRetryPolicy - 自动重试策略决策器
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AutoRetryPolicy, RetryDecision, ErrorCategory } from './auto_retry_policy.js';

describe('AutoRetryPolicy', () => {
  it('categorizes 429 as rate_limit', () => {
    const p = new AutoRetryPolicy();
    const d = p.decide(429, 'Too Many Requests', 0);
    assert.equal(d.category, ErrorCategory.RateLimit);
    assert.equal(d.shouldRetry, true);
  });

  it('categorizes 500 as server_error', () => {
    const p = new AutoRetryPolicy();
    const d = p.decide(500, 'Internal Server Error', 0);
    assert.equal(d.category, ErrorCategory.ServerError);
    assert.equal(d.shouldRetry, true);
  });

  it('categorizes 400 as client_error (no retry)', () => {
    const p = new AutoRetryPolicy();
    const d = p.decide(400, 'Bad Request', 0);
    assert.equal(d.category, ErrorCategory.ClientError);
    assert.equal(d.shouldRetry, false);
  });

  it('categorizes 401 as auth_error (no retry)', () => {
    const p = new AutoRetryPolicy();
    const d = p.decide(401, 'Unauthorized', 0);
    assert.equal(d.shouldRetry, false);
    assert.equal(d.category, ErrorCategory.AuthError);
  });

  it('categorizes network error as network_error', () => {
    const p = new AutoRetryPolicy();
    const d = p.decideFromError(new Error('ECONNRESET'), 0);
    assert.equal(d.category, ErrorCategory.NetworkError);
    assert.equal(d.shouldRetry, true);
  });

  it('stops retrying after maxAttempts', () => {
    const p = new AutoRetryPolicy({ maxAttempts: 3 });
    const d = p.decide(500, 'error', 3);
    assert.equal(d.shouldRetry, false);
  });

  it('uses exponential backoff delay for rate limits', () => {
    const p = new AutoRetryPolicy();
    const d0 = p.decide(429, '', 0);
    const d1 = p.decide(429, '', 1);
    assert.ok(d1.delayMs > d0.delayMs);
  });

  it('caps delay at maxDelayMs', () => {
    const p = new AutoRetryPolicy({ maxDelayMs: 1000 });
    const d = p.decide(429, '', 10);
    assert.ok(d.delayMs <= 1000);
  });

  it('categorizes 503 as server_error', () => {
    const p = new AutoRetryPolicy();
    const d = p.decide(503, 'Service Unavailable', 0);
    assert.equal(d.category, ErrorCategory.ServerError);
    assert.equal(d.shouldRetry, true);
  });

  it('categorizes overload message as overload', () => {
    const p = new AutoRetryPolicy();
    const d = p.decide(529, 'overloaded', 0);
    assert.equal(d.category, ErrorCategory.Overload);
    assert.equal(d.shouldRetry, true);
  });
});
