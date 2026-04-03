import { describe, it } from 'node:test';
import assert from 'node:assert';
import { RateLimiter } from './rate_limiter.js';

describe('RateLimiter', () => {
  it('should allow requests within limit', async () => {
    const limiter = new RateLimiter({ max: 2, window: 100 });

    const r1 = await limiter.acquire();
    const r2 = await limiter.acquire();

    assert.strictEqual(r1, true);
    assert.strictEqual(r2, true);
  });

  it('should block requests exceeding limit', async () => {
    const limiter = new RateLimiter({ max: 2, window: 100 });

    await limiter.acquire();
    await limiter.acquire();

    const start = Date.now();
    await limiter.acquire();
    const elapsed = Date.now() - start;

    assert.ok(elapsed >= 90);
  });

  it('should reset after window', async () => {
    const limiter = new RateLimiter({ max: 1, window: 50 });

    await limiter.acquire();
    await new Promise(r => setTimeout(r, 60));

    const start = Date.now();
    await limiter.acquire();
    const elapsed = Date.now() - start;

    assert.ok(elapsed < 10);
  });

  it('should support tryAcquire', async () => {
    const limiter = new RateLimiter({ max: 1, window: 100 });

    const r1 = limiter.tryAcquire();
    const r2 = limiter.tryAcquire();

    assert.strictEqual(r1, true);
    assert.strictEqual(r2, false);
  });

  it('should track remaining tokens', async () => {
    const limiter = new RateLimiter({ max: 3, window: 100 });

    assert.strictEqual(limiter.remaining, 3);
    await limiter.acquire();
    assert.strictEqual(limiter.remaining, 2);
    await limiter.acquire();
    assert.strictEqual(limiter.remaining, 1);
  });
});
