import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HopscotchHashing } from './hopscotch_hashing.js';

describe('HopscotchHashing', () => {
  it('set and get basic values', () => {
    const h = new HopscotchHashing<number>();
    h.set('a', 1);
    h.set('b', 2);
    assert.equal(h.get('a'), 1);
    assert.equal(h.get('b'), 2);
  });

  it('has returns correct result', () => {
    const h = new HopscotchHashing<string>();
    h.set('key', 'val');
    assert.ok(h.has('key'));
    assert.ok(!h.has('other'));
  });

  it('delete removes entry', () => {
    const h = new HopscotchHashing<number>();
    h.set('x', 42);
    assert.ok(h.delete('x'));
    assert.ok(!h.has('x'));
    assert.equal(h.size, 0);
  });

  it('size tracks count correctly', () => {
    const h = new HopscotchHashing<number>();
    for (let i = 0; i < 10; i++) h.set(`k${i}`, i);
    assert.equal(h.size, 10);
    h.delete('k5');
    assert.equal(h.size, 9);
  });

  it('updates existing key', () => {
    const h = new HopscotchHashing<number>();
    h.set('k', 1);
    h.set('k', 2);
    assert.equal(h.get('k'), 2);
    assert.equal(h.size, 1);
  });

  it('handles many insertions with resize', () => {
    const h = new HopscotchHashing<number>(8);
    for (let i = 0; i < 50; i++) h.set(`key${i}`, i);
    assert.equal(h.size, 50);
    for (let i = 0; i < 50; i++) {
      assert.equal(h.get(`key${i}`), i);
    }
  });

  it('get returns undefined for missing keys', () => {
    const h = new HopscotchHashing<number>();
    assert.equal(h.get('missing'), undefined);
  });
});
