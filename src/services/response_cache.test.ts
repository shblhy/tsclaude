import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ResponseCache } from './response_cache.js';

describe('ResponseCache', () => {
  it('should cache and retrieve response', () => {
    const cache = new ResponseCache();
    const key = 'test-prompt';
    const response = { text: 'Hello', tokens: 10 };

    cache.set(key, response);
    const cached = cache.get(key);

    assert.deepStrictEqual(cached, response);
  });

  it('should return undefined for non-existent key', () => {
    const cache = new ResponseCache();
    assert.strictEqual(cache.get('non-existent'), undefined);
  });

  it('should respect TTL', async () => {
    const cache = new ResponseCache({ ttl: 100 });
    cache.set('key', { text: 'value' });

    await new Promise(resolve => setTimeout(resolve, 150));
    assert.strictEqual(cache.get('key'), undefined);
  });

  it('should respect max size', () => {
    const cache = new ResponseCache({ maxSize: 2 });
    cache.set('k1', { text: 'v1' });
    cache.set('k2', { text: 'v2' });
    cache.set('k3', { text: 'v3' });

    assert.strictEqual(cache.get('k1'), undefined);
    assert.ok(cache.get('k2'));
    assert.ok(cache.get('k3'));
  });

  it('should clear cache', () => {
    const cache = new ResponseCache();
    cache.set('k1', { text: 'v1' });
    cache.set('k2', { text: 'v2' });

    cache.clear();
    assert.strictEqual(cache.get('k1'), undefined);
    assert.strictEqual(cache.get('k2'), undefined);
  });

  it('should generate consistent hash for same input', () => {
    const cache = new ResponseCache();
    const input = { model: 'claude-3', prompt: 'test' };

    const hash1 = cache.hash(input);
    const hash2 = cache.hash(input);

    assert.strictEqual(hash1, hash2);
  });

  it('should generate different hash for different input', () => {
    const cache = new ResponseCache();
    const hash1 = cache.hash({ prompt: 'test1' });
    const hash2 = cache.hash({ prompt: 'test2' });

    assert.notStrictEqual(hash1, hash2);
  });
});
