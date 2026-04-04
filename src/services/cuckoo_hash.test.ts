import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CuckooHashMap } from './cuckoo_hash.ts';

describe('CuckooHashMap', () => {
  it('inserts and retrieves values', () => {
    const map = new CuckooHashMap<string, number>();
    map.set('a', 1);
    map.set('b', 2);
    assert.equal(map.get('a'), 1);
    assert.equal(map.get('b'), 2);
  });

  it('returns undefined for missing keys', () => {
    const map = new CuckooHashMap<string, number>();
    assert.equal(map.get('missing'), undefined);
  });

  it('updates existing key', () => {
    const map = new CuckooHashMap<string, number>();
    map.set('x', 10);
    map.set('x', 20);
    assert.equal(map.get('x'), 20);
    assert.equal(map.size(), 1);
  });

  it('deletes keys', () => {
    const map = new CuckooHashMap<string, number>();
    map.set('k', 42);
    assert.equal(map.has('k'), true);
    map.delete('k');
    assert.equal(map.has('k'), false);
    assert.equal(map.get('k'), undefined);
  });

  it('handles many insertions', () => {
    const map = new CuckooHashMap<string, number>();
    for (let i = 0; i < 100; i++) {
      map.set(`key${i}`, i);
    }
    assert.equal(map.size(), 100);
    for (let i = 0; i < 100; i++) {
      assert.equal(map.get(`key${i}`), i);
    }
  });

  it('reports correct size', () => {
    const map = new CuckooHashMap<string, number>();
    assert.equal(map.size(), 0);
    map.set('a', 1);
    assert.equal(map.size(), 1);
    map.delete('a');
    assert.equal(map.size(), 0);
  });

  it('checks has correctly', () => {
    const map = new CuckooHashMap<number, string>();
    map.set(1, 'one');
    assert.equal(map.has(1), true);
    assert.equal(map.has(2), false);
  });
});
