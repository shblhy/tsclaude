/**
 * TDD: CompletionCache - 会话级补全结果缓存
 *
 * 对应 Claude Code 的 completionCache.ts
 * 缓存 Tab 补全的计算结果，避免每次按 Tab 重新扫描文件/命令
 * 设计特点：
 * - 以输入前缀为 key
 * - TTL 过期（默认 30s）
 * - 支持手动失效（文件系统变化时）
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { CompletionCache } from './completion_cache.js';

describe('CompletionCache', () => {
  let cache: CompletionCache;

  beforeEach(() => {
    cache = new CompletionCache({ ttlMs: 1000 });
  });

  it('未缓存的 prefix 返回 null', () => {
    assert.strictEqual(cache.get('/he'), null);
  });

  it('set 后 get 返回缓存的候选项', () => {
    const items = ['/help', '/history', '/hello'];
    cache.set('/he', items);
    assert.deepStrictEqual(cache.get('/he'), items);
  });

  it('TTL 过期后 get 返回 null', async () => {
    const shortCache = new CompletionCache({ ttlMs: 50 });
    shortCache.set('/he', ['/help']);
    await new Promise(r => setTimeout(r, 100));
    assert.strictEqual(shortCache.get('/he'), null);
  });

  it('TTL 未过期时 get 正常返回', async () => {
    const cache2 = new CompletionCache({ ttlMs: 500 });
    cache2.set('/he', ['/help']);
    await new Promise(r => setTimeout(r, 50));
    assert.deepStrictEqual(cache2.get('/he'), ['/help']);
  });

  it('invalidate 清除指定 prefix 的缓存', () => {
    cache.set('/he', ['/help']);
    cache.invalidate('/he');
    assert.strictEqual(cache.get('/he'), null);
  });

  it('invalidatePrefix 清除所有匹配前缀的 key', () => {
    cache.set('/he', ['/help']);
    cache.set('/hi', ['/history']);
    cache.set('@Ba', ['@Bash']);
    cache.invalidatePrefix('/h');
    assert.strictEqual(cache.get('/he'), null);
    assert.strictEqual(cache.get('/hi'), null);
    assert.deepStrictEqual(cache.get('@Ba'), ['@Bash']); // 不应被清除
  });

  it('clear 清空所有缓存', () => {
    cache.set('/he', ['/help']);
    cache.set('@Ba', ['@Bash']);
    cache.clear();
    assert.strictEqual(cache.get('/he'), null);
    assert.strictEqual(cache.get('@Ba'), null);
  });

  it('size 返回当前缓存条目数', () => {
    assert.strictEqual(cache.size(), 0);
    cache.set('/he', ['/help']);
    cache.set('@Ba', ['@Bash']);
    assert.strictEqual(cache.size(), 2);
  });

  it('set 相同 key 更新内容', () => {
    cache.set('/he', ['/help']);
    cache.set('/he', ['/help', '/history']);
    assert.deepStrictEqual(cache.get('/he'), ['/help', '/history']);
    assert.strictEqual(cache.size(), 1);
  });

  it('getOrCompute 命中时不调用 compute 函数', () => {
    let computeCalls = 0;
    cache.set('/he', ['/help']);
    const result = cache.getOrCompute('/he', () => {
      computeCalls++;
      return ['/help', '/extra'];
    });
    assert.strictEqual(computeCalls, 0);
    assert.deepStrictEqual(result, ['/help']);
  });

  it('getOrCompute 未命中时调用 compute 函数并缓存', () => {
    let computeCalls = 0;
    const result = cache.getOrCompute('/he', () => {
      computeCalls++;
      return ['/help'];
    });
    assert.strictEqual(computeCalls, 1);
    assert.deepStrictEqual(result, ['/help']);
    // 第二次应命中缓存
    cache.getOrCompute('/he', () => { computeCalls++; return []; });
    assert.strictEqual(computeCalls, 1);
  });
});
