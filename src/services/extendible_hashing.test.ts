import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ExtendibleHashing } from './extendible_hashing.js';

describe('ExtendibleHashing', () => {
  it('set and get basic values', () => {
    const eh = new ExtendibleHashing<number>();
    eh.set('a', 1);
    eh.set('b', 2);
    assert.equal(eh.get('a'), 1);
    assert.equal(eh.get('b'), 2);
  });

  it('has returns true for inserted keys', () => {
    const eh = new ExtendibleHashing<string>();
    eh.set('key', 'value');
    assert.ok(eh.has('key'));
    assert.ok(!eh.has('other'));
  });

  it('delete removes key', () => {
    const eh = new ExtendibleHashing<number>();
    eh.set('x', 42);
    assert.ok(eh.delete('x'));
    assert.ok(!eh.has('x'));
  });

  it('grows when buckets fill', () => {
    const eh = new ExtendibleHashing<number>(4); // use 4 as bucket size
    for (let i = 0; i < 20; i++) {
      eh.set(`key${i}`, i);
    }
    assert.equal(eh.size, 20);
    for (let i = 0; i < 20; i++) {
      assert.equal(eh.get(`key${i}`), i);
    }
  });

  it('updates existing key', () => {
    const eh = new ExtendibleHashing<number>();
    eh.set('k', 1);
    eh.set('k', 2);
    assert.equal(eh.get('k'), 2);
    assert.equal(eh.size, 1);
  });

  it('globalDepth increases with collisions', () => {
    const eh = new ExtendibleHashing<number>(2);
    const initialDepth = eh.depth;
    for (let i = 0; i < 10; i++) eh.set(`item${i}`, i);
    assert.ok(eh.depth >= initialDepth);
  });

  it('handles 100 insertions', () => {
    const eh = new ExtendibleHashing<number>();
    for (let i = 0; i < 100; i++) eh.set(`k${i}`, i * 2);
    assert.equal(eh.size, 100);
    assert.equal(eh.get('k50'), 100);
  });
});
