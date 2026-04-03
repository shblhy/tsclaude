import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ToolResultCache } from './tool_result_cache.js';

describe('ToolResultCache', () => {
  it('should cache tool result', () => {
    const cache = new ToolResultCache();
    const result = { output: 'test result' };

    cache.set('Read', { file_path: '/test.txt' }, result);
    const cached = cache.get('Read', { file_path: '/test.txt' });

    assert.deepStrictEqual(cached, result);
  });

  it('should return undefined for cache miss', () => {
    const cache = new ToolResultCache();
    const result = cache.get('Read', { file_path: '/test.txt' });
    assert.strictEqual(result, undefined);
  });

  it('should generate same key for same input', () => {
    const cache = new ToolResultCache();

    cache.set('Read', { file_path: '/test.txt', limit: 100 }, { output: 'result' });
    const cached = cache.get('Read', { file_path: '/test.txt', limit: 100 });

    assert.ok(cached);
  });

  it('should generate different key for different input', () => {
    const cache = new ToolResultCache();

    cache.set('Read', { file_path: '/test1.txt' }, { output: 'result1' });
    const cached = cache.get('Read', { file_path: '/test2.txt' });

    assert.strictEqual(cached, undefined);
  });

  it('should respect TTL', async () => {
    const cache = new ToolResultCache({ ttl: 100 });

    cache.set('Read', { file_path: '/test.txt' }, { output: 'result' });
    await new Promise(resolve => setTimeout(resolve, 150));

    const cached = cache.get('Read', { file_path: '/test.txt' });
    assert.strictEqual(cached, undefined);
  });

  it('should invalidate by tool name', () => {
    const cache = new ToolResultCache();

    cache.set('Read', { file_path: '/test.txt' }, { output: 'result1' });
    cache.set('Write', { file_path: '/test.txt' }, { output: 'result2' });

    cache.invalidate('Read');

    assert.strictEqual(cache.get('Read', { file_path: '/test.txt' }), undefined);
    assert.ok(cache.get('Write', { file_path: '/test.txt' }));
  });

  it('should clear all cache', () => {
    const cache = new ToolResultCache();

    cache.set('Read', { file_path: '/test1.txt' }, { output: 'result1' });
    cache.set('Write', { file_path: '/test2.txt' }, { output: 'result2' });

    cache.clear();

    assert.strictEqual(cache.get('Read', { file_path: '/test1.txt' }), undefined);
    assert.strictEqual(cache.get('Write', { file_path: '/test2.txt' }), undefined);
  });

  it('should respect max size', () => {
    const cache = new ToolResultCache({ maxSize: 2 });

    cache.set('Read', { file_path: '/test1.txt' }, { output: 'result1' });
    cache.set('Read', { file_path: '/test2.txt' }, { output: 'result2' });
    cache.set('Read', { file_path: '/test3.txt' }, { output: 'result3' });

    assert.strictEqual(cache.get('Read', { file_path: '/test1.txt' }), undefined);
    assert.ok(cache.get('Read', { file_path: '/test2.txt' }));
    assert.ok(cache.get('Read', { file_path: '/test3.txt' }));
  });
});
