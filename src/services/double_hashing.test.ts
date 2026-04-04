import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DoubleHashing } from './double_hashing.js';

describe('DoubleHashing', () => {
  it('set and get basic values', () => {
    const m = new DoubleHashing<number>();
    m.set('a', 1);
    m.set('b', 2);
    assert.equal(m.get('a'), 1);
    assert.equal(m.get('b'), 2);
  });

  it('has returns correct result', () => {
    const m = new DoubleHashing<string>();
    m.set('key', 'val');
    assert.ok(m.has('key'));
    assert.ok(!m.has('other'));
  });

  it('delete removes entry and allows re-insertion', () => {
    const m = new DoubleHashing<number>();
    m.set('x', 42);
    assert.ok(m.delete('x'));
    assert.ok(!m.has('x'));
    m.set('x', 100);
    assert.equal(m.get('x'), 100);
  });

  it('updates existing key without changing size', () => {
    const m = new DoubleHashing<number>();
    m.set('k', 1);
    m.set('k', 2);
    assert.equal(m.get('k'), 2);
    assert.equal(m.size, 1);
  });

  it('handles many insertions', () => {
    const m = new DoubleHashing<number>();
    for (let i = 0; i < 100; i++) m.set(`key${i}`, i);
    assert.equal(m.size, 100);
    for (let i = 0; i < 100; i++) assert.equal(m.get(`key${i}`), i);
  });

  it('get returns undefined for missing key', () => {
    const m = new DoubleHashing<number>();
    assert.equal(m.get('missing'), undefined);
  });

  it('size tracks count with deletes', () => {
    const m = new DoubleHashing<number>();
    for (let i = 0; i < 10; i++) m.set(`k${i}`, i);
    m.delete('k3');
    assert.equal(m.size, 9);
  });
});
