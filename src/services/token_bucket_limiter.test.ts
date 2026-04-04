import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBucketLimiter } from './token_bucket_limiter.ts';

describe('TokenBucketLimiter', () => {
  it('allows requests within bucket capacity', () => {
    const limiter = new TokenBucketLimiter(10, 1);
    assert.equal(limiter.tryConsume(5), true);
    assert.equal(limiter.tryConsume(5), true);
  });

  it('denies requests exceeding available tokens', () => {
    const limiter = new TokenBucketLimiter(5, 1);
    assert.equal(limiter.tryConsume(5), true);
    assert.equal(limiter.tryConsume(1), false);
  });

  it('refills tokens over time', () => {
    const limiter = new TokenBucketLimiter(10, 10);
    limiter.tryConsume(10);
    const now = Date.now() + 500;
    assert.equal(limiter.tryConsume(5, now), true);
  });

  it('does not exceed max capacity on refill', () => {
    const limiter = new TokenBucketLimiter(5, 100);
    const now = Date.now() + 10000;
    assert.equal(limiter.availableTokens(now), 5);
  });

  it('reports current available tokens', () => {
    const limiter = new TokenBucketLimiter(10, 1);
    limiter.tryConsume(3);
    assert.equal(limiter.availableTokens(), 7);
  });

  it('reset restores full capacity', () => {
    const limiter = new TokenBucketLimiter(10, 1);
    limiter.tryConsume(8);
    limiter.reset();
    assert.equal(limiter.availableTokens(), 10);
  });
});
