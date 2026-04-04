import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LinearProbingHash } from './linear_probing_hash.js';

describe('LinearProbingHash', () => {
  it('set and get basic values', () => {
    const m = new LinearProbingHash<number>();
    m.set('a', 1);
    m.set('b', 2);
    assert.equal(m.get('a'), 1);
    assert.equal(m.get('b'), 2);
  });

  it('has returns correct result', () => {
    const m = new LinearProbingHash<string>();
    m.set('key', 'val');
    assert.ok(m.has('key'));
    assert.ok(!m.has('other'));
  });

  it('delete removes entry', () => {
    const m = new LinearProbingHash<number>();
    m.set('x', 42);
    assert.ok(m.delete('x'));
    assert.ok(!m.has('x'));
    assert.equal(m.size, 0);
  });

  it('updates existing key', () => {
    const m = new LinearProbingHash<number>();
    m.set('k', 1);
    m.set('k', 2);
    assert.equal(m.get('k'), 2);
    assert.equal(m.size, 1);
  });

  it('handles collisions via linear probing', () => {
    const m = new LinearProbingHash<number>(4);
    for (let i = 0; i < 20; i++) m.set(`k${i}`, i);
    assert.equal(m.size, 20);
    for (let i = 0; i < 20; i++) assert.equal(m.get(`k${i}`), i);
  });

  it('load factor stays reasonable', () => {
    const m = new LinearProbingHash<number>();
    for (let i = 0; i < 100; i++) m.set(`key${i}`, i);
    assert.ok(m.loadFactor <= 0.75);
  });

  it('get returns undefined for missing', () => {
    const m = new LinearProbingHash<number>();
    assert.equal(m.get('missing'), undefined);
  });

  it('size tracked correctly after deletes', () => {
    const m = new LinearProbingHash<number>();
    for (let i = 0; i < 10; i++) m.set(`k${i}`, i);
    m.delete('k5');
    m.delete('k7');
    assert.equal(m.size, 8);
  });
});
