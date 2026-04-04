import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RateLimiter } from './rate_limiter.ts';

describe('RateLimiter', () => {
  it('allows requests within limit', () => {
    const limiter = new RateLimiter({ maxRequests: 3, windowMs: 1000 });
    assert.equal(limiter.tryAcquire(), true);
    assert.equal(limiter.tryAcquire(), true);
    assert.equal(limiter.tryAcquire(), true);
  });

  it('blocks requests exceeding limit', () => {
    const limiter = new RateLimiter({ maxRequests: 2, windowMs: 1000 });
    limiter.tryAcquire();
    limiter.tryAcquire();
    assert.equal(limiter.tryAcquire(), false);
  });

  it('reports remaining requests correctly', () => {
    const limiter = new RateLimiter({ maxRequests: 5, windowMs: 1000 });
    assert.equal(limiter.remaining(), 5);
    limiter.tryAcquire();
    limiter.tryAcquire();
    assert.equal(limiter.remaining(), 3);
  });

  it('resets after window expires', async () => {
    const limiter = new RateLimiter({ maxRequests: 1, windowMs: 50 });
    assert.equal(limiter.tryAcquire(), true);
    assert.equal(limiter.tryAcquire(), false);
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(limiter.tryAcquire(), true);
  });

  it('reset() manually resets the window', () => {
    const limiter = new RateLimiter({ maxRequests: 1, windowMs: 10000 });
    limiter.tryAcquire();
    assert.equal(limiter.tryAcquire(), false);
    limiter.reset();
    assert.equal(limiter.tryAcquire(), true);
  });
});
