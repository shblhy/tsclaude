import { describe, it } from 'node:test';
import assert from 'node:assert';
import { TokenBucket } from './token_bucket';

describe('TokenBucket', () => {
  it('should allow requests within capacity', () => {
    const bucket = new TokenBucket(10, 1);

    assert.strictEqual(bucket.tryConsume(5), true);
    assert.strictEqual(bucket.tryConsume(5), true);
  });

  it('should reject requests exceeding capacity', () => {
    const bucket = new TokenBucket(10, 1);

    assert.strictEqual(bucket.tryConsume(10), true);
    assert.strictEqual(bucket.tryConsume(1), false);
  });

  it('should refill tokens over time', async () => {
    const bucket = new TokenBucket(10, 10);

    bucket.tryConsume(10);
    assert.strictEqual(bucket.tryConsume(1), false);

    await new Promise(resolve => setTimeout(resolve, 150));

    assert.strictEqual(bucket.tryConsume(1), true);
  });

  it('should not exceed capacity when refilling', async () => {
    const bucket = new TokenBucket(10, 10);

    await new Promise(resolve => setTimeout(resolve, 200));

    assert.strictEqual(bucket.tryConsume(10), true);
    assert.strictEqual(bucket.tryConsume(1), false);
  });

  it('should handle consume with wait', async () => {
    const bucket = new TokenBucket(5, 10);

    bucket.tryConsume(5);
    const start = Date.now();
    await bucket.consume(2);
    const elapsed = Date.now() - start;

    assert.ok(elapsed >= 100);
  });

  it('should get available tokens', () => {
    const bucket = new TokenBucket(10, 1);

    assert.strictEqual(bucket.getAvailableTokens(), 10);
    bucket.tryConsume(3);
    assert.strictEqual(bucket.getAvailableTokens(), 7);
  });

  it('should handle zero tokens', () => {
    const bucket = new TokenBucket(0, 1);

    assert.strictEqual(bucket.tryConsume(1), false);
  });
});
