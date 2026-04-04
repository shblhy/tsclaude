import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RateLimiterTokenBucket } from './rate_limiter_token_bucket.ts';

describe('RateLimiterTokenBucket', () => {
  it('allows requests within capacity', () => {
    const limiter = new RateLimiterTokenBucket({ capacity: 5, refillRate: 1 });
    for (let i = 0; i < 5; i++) {
      assert.equal(limiter.consume(1), true);
    }
  });

  it('rejects when tokens exhausted', () => {
    const limiter = new RateLimiterTokenBucket({ capacity: 2, refillRate: 1 });
    limiter.consume(1);
    limiter.consume(1);
    assert.equal(limiter.consume(1), false);
  });

  it('refills tokens over time', () => {
    const limiter = new RateLimiterTokenBucket({ capacity: 5, refillRate: 10 });
    limiter.consume(5);
    // Simulate 1 second passing
    limiter.addTokens(10);
    assert.equal(limiter.consume(5), true);
  });

  it('does not exceed capacity when refilling', () => {
    const limiter = new RateLimiterTokenBucket({ capacity: 3, refillRate: 1 });
    limiter.addTokens(100);
    assert.equal(limiter.available(), 3);
  });

  it('consume multiple tokens at once', () => {
    const limiter = new RateLimiterTokenBucket({ capacity: 10, refillRate: 1 });
    assert.equal(limiter.consume(5), true);
    assert.equal(limiter.available(), 5);
  });

  it('throws for invalid capacity', () => {
    assert.throws(() => new RateLimiterTokenBucket({ capacity: 0, refillRate: 1 }));
  });

  it('tryConsume returns token count available', () => {
    const limiter = new RateLimiterTokenBucket({ capacity: 3, refillRate: 1 });
    assert.equal(limiter.available(), 3);
    limiter.consume(2);
    assert.equal(limiter.available(), 1);
  });
});
