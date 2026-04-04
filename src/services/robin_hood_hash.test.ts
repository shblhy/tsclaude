import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RobinHoodHashMap } from './robin_hood_hash.ts';

describe('RobinHoodHashMap', () => {
  it('inserts and retrieves values', () => {
    const map = new RobinHoodHashMap<string, number>();
    map.set('hello', 1);
    map.set('world', 2);
    assert.equal(map.get('hello'), 1);
    assert.equal(map.get('world'), 2);
  });

  it('returns undefined for missing key', () => {
    const map = new RobinHoodHashMap<string, number>();
    assert.equal(map.get('missing'), undefined);
  });

  it('updates existing key', () => {
    const map = new RobinHoodHashMap<string, number>();
    map.set('a', 10);
    map.set('a', 20);
    assert.equal(map.get('a'), 20);
    assert.equal(map.size(), 1);
  });

  it('deletes entries', () => {
    const map = new RobinHoodHashMap<string, number>();
    map.set('x', 5);
    map.delete('x');
    assert.equal(map.has('x'), false);
  });

  it('handles many entries', () => {
    const map = new RobinHoodHashMap<string, number>();
    for (let i = 0; i < 200; i++) {
      map.set(`k${i}`, i * 2);
    }
    for (let i = 0; i < 200; i++) {
      assert.equal(map.get(`k${i}`), i * 2);
    }
  });

  it('reports correct size', () => {
    const map = new RobinHoodHashMap<number, number>();
    assert.equal(map.size(), 0);
    map.set(1, 1);
    map.set(2, 2);
    assert.equal(map.size(), 2);
    map.delete(1);
    assert.equal(map.size(), 1);
  });

  it('has returns correct result', () => {
    const map = new RobinHoodHashMap<string, boolean>();
    map.set('present', true);
    assert.equal(map.has('present'), true);
    assert.equal(map.has('absent'), false);
  });
});
