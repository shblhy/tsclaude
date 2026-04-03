import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LeakyBucket } from './leaky_bucket.ts';

describe('LeakyBucket', () => {
  it('accepts requests when bucket has space', () => {
    const now = 1000;
    const bucket = new LeakyBucket(5, 1, now);
    assert.equal(bucket.add(now), true);
    assert.equal(bucket.add(now), true);
    assert.equal(bucket.getSize(now), 2);
  });

  it('rejects requests when bucket is full', () => {
    const now = 1000;
    const bucket = new LeakyBucket(2, 1, now);
    bucket.add(now);
    bucket.add(now);
    assert.equal(bucket.isFull(now), true);
    assert.equal(bucket.add(now), false);
  });

  it('leaks requests over time', () => {
    const now = 1000;
    const bucket = new LeakyBucket(10, 2, now); // 2 per second = 500ms each
    bucket.add(now);
    bucket.add(now);
    bucket.add(now);
    // after 1000ms, 2 leaked
    assert.equal(bucket.getSize(now + 1000), 1);
  });

  it('getCapacity returns configured capacity', () => {
    const bucket = new LeakyBucket(10, 5, 0);
    assert.equal(bucket.getCapacity(), 10);
  });

  it('drain empties the bucket', () => {
    const bucket = new LeakyBucket(5, 1, 1000);
    bucket.add(1000);
    bucket.add(1000);
    bucket.drain();
    assert.equal(bucket.getSize(1000), 0);
  });
});
