import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBucketRateLimiter } from './rate_limiter.ts';

describe('TokenBucketRateLimiter', () => {
  it('should allow requests within capacity', () => {
    const limiter = new TokenBucketRateLimiter(10, 1);
    assert.equal(limiter.tryConsume(5), true);
    assert.equal(limiter.tryConsume(5), true);
  });

  it('should reject requests exceeding available tokens', () => {
    const limiter = new TokenBucketRateLimiter(5, 1);
    assert.equal(limiter.tryConsume(5), true);
    assert.equal(limiter.tryConsume(1), false);
  });

  it('should report available tokens', () => {
    const limiter = new TokenBucketRateLimiter(10, 1);
    limiter.tryConsume(4);
    assert.equal(limiter.availableTokens(), 6);
  });

  it('should refill tokens over time', () => {
    const limiter = new TokenBucketRateLimiter(10, 10, 0);
    limiter.tryConsume(10);
    assert.equal(limiter.availableTokens(), 0);
    limiter.refill(1000);
    assert.equal(limiter.availableTokens(), 10);
  });

  it('should not exceed capacity when refilling', () => {
    const limiter = new TokenBucketRateLimiter(10, 10, 0);
    limiter.refill(2000);
    assert.equal(limiter.availableTokens(), 10);
  });

  it('should reset to full capacity', () => {
    const limiter = new TokenBucketRateLimiter(5, 1);
    limiter.tryConsume(5);
    limiter.reset();
    assert.equal(limiter.availableTokens(), 5);
  });
});
