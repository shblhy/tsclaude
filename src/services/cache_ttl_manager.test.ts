import { strict as assert } from 'assert';
import { test } from 'node:test';
import { CacheTTLManager } from './cache_ttl_manager.ts';

test('set and get within TTL', () => {
  const cache = new CacheTTLManager<string, number>();
  cache.set('a', 42, 60000);
  assert.equal(cache.get('a'), 42);
});

test('returns undefined after TTL', async () => {
  const cache = new CacheTTLManager<string, number>();
  cache.set('a', 42, 10);
  await new Promise(r => setTimeout(r, 20));
  assert.equal(cache.get('a'), undefined);
});

test('has returns false for expired', async () => {
  const cache = new CacheTTLManager<string, number>();
  cache.set('x', 1, 10);
  await new Promise(r => setTimeout(r, 20));
  assert.equal(cache.has('x'), false);
});

test('purgeExpired removes stale entries', async () => {
  const cache = new CacheTTLManager<string, number>();
  cache.set('a', 1, 10);
  cache.set('b', 2, 60000);
  await new Promise(r => setTimeout(r, 20));
  const removed = cache.purgeExpired();
  assert.equal(removed, 1);
});
