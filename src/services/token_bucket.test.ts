import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBucket } from './token_bucket.ts';

describe('TokenBucket', () => {
  it('allows consumption when tokens available', () => {
    const bucket = new TokenBucket({ capacity: 10, refillRate: 1, refillIntervalMs: 1000 });
    assert.equal(bucket.consume(5), true);
    assert.equal(bucket.available(), 5);
  });

  it('rejects consumption exceeding available tokens', () => {
    const bucket = new TokenBucket({ capacity: 3, refillRate: 1, refillIntervalMs: 1000 });
    assert.equal(bucket.consume(5), false);
    assert.equal(bucket.available(), 3);
  });

  it('refills tokens after interval', async () => {
    const bucket = new TokenBucket({ capacity: 5, refillRate: 2, refillIntervalMs: 50 });
    bucket.consume(5);
    assert.equal(bucket.available(), 0);
    await new Promise((r) => setTimeout(r, 60));
    assert.ok(bucket.available() >= 2);
  });

  it('does not exceed capacity on refill', async () => {
    const bucket = new TokenBucket({ capacity: 5, refillRate: 10, refillIntervalMs: 50 });
    bucket.consume(1);
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(bucket.available(), 5);
  });

  it('consume(1) is default single token', () => {
    const bucket = new TokenBucket({ capacity: 2, refillRate: 1, refillIntervalMs: 1000 });
    assert.equal(bucket.consume(), true);
    assert.equal(bucket.consume(), true);
    assert.equal(bucket.consume(), false);
  });
});
