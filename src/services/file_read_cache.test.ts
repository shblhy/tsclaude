/**
 * TDD: FileReadCache - 文件读取 LRU 缓存
 *
 * 对应 Claude Code 的 fileReadCache.ts
 * 避免在同一会话中重复读取相同文件，节省 I/O 开销
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { FileReadCache } from './file_read_cache.js';

describe('FileReadCache', () => {
  let cache: FileReadCache;

  beforeEach(() => {
    cache = new FileReadCache(3); // 最多缓存 3 个文件
  });

  it('第一次读取文件返回 null（缓存未命中）', () => {
    const result = cache.get('/tmp/foo.ts');
    assert.strictEqual(result, null);
  });

  it('set 后 get 可以取回内容', () => {
    cache.set('/tmp/foo.ts', 'const x = 1;');
    assert.strictEqual(cache.get('/tmp/foo.ts'), 'const x = 1;');
  });

  it('LRU 驱逐：容量满时驱逐最久未使用的条目', () => {
    cache.set('/a.ts', 'a');
    cache.set('/b.ts', 'b');
    cache.set('/c.ts', 'c');
    // 访问 /a.ts 使其变为最近使用
    cache.get('/a.ts');
    // 插入第 4 个，/b.ts 应被驱逐（最久未使用）
    cache.set('/d.ts', 'd');
    assert.strictEqual(cache.get('/b.ts'), null, '/b.ts 应已被驱逐');
    assert.strictEqual(cache.get('/a.ts'), 'a', '/a.ts 应仍在缓存');
    assert.strictEqual(cache.get('/d.ts'), 'd');
  });

  it('invalidate 删除指定路径的缓存', () => {
    cache.set('/tmp/foo.ts', 'content');
    cache.invalidate('/tmp/foo.ts');
    assert.strictEqual(cache.get('/tmp/foo.ts'), null);
  });

  it('clear 清空所有缓存', () => {
    cache.set('/a.ts', 'a');
    cache.set('/b.ts', 'b');
    cache.clear();
    assert.strictEqual(cache.get('/a.ts'), null);
    assert.strictEqual(cache.get('/b.ts'), null);
  });

  it('size 返回当前缓存条目数', () => {
    assert.strictEqual(cache.size(), 0);
    cache.set('/a.ts', 'a');
    cache.set('/b.ts', 'b');
    assert.strictEqual(cache.size(), 2);
  });

  it('has 检测缓存是否包含某路径', () => {
    cache.set('/a.ts', 'content');
    assert.strictEqual(cache.has('/a.ts'), true);
    assert.strictEqual(cache.has('/missing.ts'), false);
  });

  it('set 相同路径更新内容', () => {
    cache.set('/a.ts', 'v1');
    cache.set('/a.ts', 'v2');
    assert.strictEqual(cache.get('/a.ts'), 'v2');
    assert.strictEqual(cache.size(), 1);
  });

  it('默认容量为 100', () => {
    const defaultCache = new FileReadCache();
    assert.strictEqual(defaultCache.capacity(), 100);
  });
});
