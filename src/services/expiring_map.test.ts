import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ExpiringMap } from './expiring_map.ts';

describe('ExpiringMap', () => {
  it('stores and retrieves values', () => {
    const map = new ExpiringMap<string, number>(1000);
    map.set('a', 1);
    assert.equal(map.get('a'), 1);
  });

  it('returns undefined for missing keys', () => {
    const map = new ExpiringMap<string, number>(1000);
    assert.equal(map.get('missing'), undefined);
  });

  it('expires entries after ttl', async () => {
    const map = new ExpiringMap<string, number>(50);
    map.set('x', 99);
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(map.get('x'), undefined);
  });

  it('has() returns false for expired entries', async () => {
    const map = new ExpiringMap<string, string>(50);
    map.set('key', 'val');
    assert.equal(map.has('key'), true);
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(map.has('key'), false);
  });

  it('delete removes entry', () => {
    const map = new ExpiringMap<string, number>(1000);
    map.set('b', 2);
    map.delete('b');
    assert.equal(map.get('b'), undefined);
  });

  it('size reflects live entries only', async () => {
    const map = new ExpiringMap<string, number>(50);
    map.set('a', 1);
    map.set('b', 2);
    assert.equal(map.size(), 2);
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(map.size(), 0);
  });
});
