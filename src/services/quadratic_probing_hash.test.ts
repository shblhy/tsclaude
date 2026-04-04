import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { QuadraticProbingHash } from './quadratic_probing_hash.js';

describe('QuadraticProbingHash', () => {
  it('set and get basic values', () => {
    const m = new QuadraticProbingHash<number>();
    m.set('a', 1);
    m.set('b', 2);
    assert.equal(m.get('a'), 1);
    assert.equal(m.get('b'), 2);
  });

  it('has returns correct result', () => {
    const m = new QuadraticProbingHash<string>();
    m.set('key', 'val');
    assert.ok(m.has('key'));
    assert.ok(!m.has('other'));
  });

  it('delete removes entry', () => {
    const m = new QuadraticProbingHash<number>();
    m.set('x', 42);
    assert.ok(m.delete('x'));
    assert.ok(!m.has('x'));
  });

  it('updates existing key', () => {
    const m = new QuadraticProbingHash<number>();
    m.set('k', 1);
    m.set('k', 2);
    assert.equal(m.get('k'), 2);
    assert.equal(m.size, 1);
  });

  it('handles many insertions with resize', () => {
    const m = new QuadraticProbingHash<number>();
    for (let i = 0; i < 100; i++) m.set(`key${i}`, i);
    assert.equal(m.size, 100);
    for (let i = 0; i < 100; i++) assert.equal(m.get(`key${i}`), i);
  });

  it('load factor stays below 0.5 after resize', () => {
    const m = new QuadraticProbingHash<number>();
    for (let i = 0; i < 50; i++) m.set(`k${i}`, i);
    assert.ok(m.loadFactor <= 0.5);
  });

  it('get returns undefined for missing', () => {
    const m = new QuadraticProbingHash<number>();
    assert.equal(m.get('missing'), undefined);
  });

  it('size tracks deletes correctly', () => {
    const m = new QuadraticProbingHash<number>();
    for (let i = 0; i < 10; i++) m.set(`k${i}`, i);
    m.delete('k0');
    m.delete('k5');
    assert.equal(m.size, 8);
  });
});
