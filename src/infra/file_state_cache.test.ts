/**
 * FileStateCache 测试
 *
 * 核心场景：
 * 1. 缓存文件状态（内容 + 时间戳）
 * 2. 路径规范化（相对路径 → 绝对路径）
 * 3. LRU 淘汰策略
 * 4. 大小限制（防止内存溢出）
 */

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

import { FileStateCache } from './file_state_cache.js';

(async () => {
  await test('应该缓存文件状态', async () => {
    const cache = new FileStateCache(10, 1024 * 1024);

    cache.set('/path/to/file.ts', {
      content: 'console.log("hello")',
      timestamp: Date.now(),
      offset: undefined,
      limit: undefined,
    });

    const state = cache.get('/path/to/file.ts');
    assert(state !== undefined, '应该能获取缓存');
    assert(state!.content === 'console.log("hello")', '内容应该匹配');
  });

  await test('应该规范化路径', async () => {
    const cache = new FileStateCache(10, 1024 * 1024);

    cache.set('/foo/../bar/file.ts', {
      content: 'test',
      timestamp: Date.now(),
      offset: undefined,
      limit: undefined,
    });

    // 规范化后应该是 /bar/file.ts
    const state = cache.get('/bar/file.ts');
    assert(state !== undefined, '规范化路径应该能命中');
    assert(state!.content === 'test', '内容应该匹配');
  });

  await test('应该支持 LRU 淘汰', async () => {
    const cache = new FileStateCache(3, 1024 * 1024);

    cache.set('/file1.ts', { content: 'a', timestamp: Date.now(), offset: undefined, limit: undefined });
    cache.set('/file2.ts', { content: 'b', timestamp: Date.now(), offset: undefined, limit: undefined });
    cache.set('/file3.ts', { content: 'c', timestamp: Date.now(), offset: undefined, limit: undefined });

    assert(cache.size === 3, '应该有3个条目');

    // 添加第4个，应该淘汰最旧的
    cache.set('/file4.ts', { content: 'd', timestamp: Date.now(), offset: undefined, limit: undefined });

    assert(cache.size === 3, '应该仍然是3个条目');
    assert(cache.get('/file1.ts') === undefined, 'file1 应该被淘汰');
    assert(cache.get('/file4.ts') !== undefined, 'file4 应该存在');
  });

  await test('应该支持大小限制', async () => {
    const cache = new FileStateCache(100, 100); // 最大 100 字节

    cache.set('/small.ts', { content: 'a'.repeat(50), timestamp: Date.now(), offset: undefined, limit: undefined });
    cache.set('/large.ts', { content: 'b'.repeat(60), timestamp: Date.now(), offset: undefined, limit: undefined });

    // 总大小超过 100，应该淘汰旧条目
    assert(cache.get('/small.ts') === undefined, 'small 应该被淘汰');
    assert(cache.get('/large.ts') !== undefined, 'large 应该存在');
  });

  await test('应该支持删除', async () => {
    const cache = new FileStateCache(10, 1024 * 1024);

    cache.set('/file.ts', { content: 'test', timestamp: Date.now(), offset: undefined, limit: undefined });
    assert(cache.has('/file.ts'), '应该存在');

    cache.delete('/file.ts');
    assert(!cache.has('/file.ts'), '应该已删除');
  });

  await test('应该支持清空', async () => {
    const cache = new FileStateCache(10, 1024 * 1024);

    cache.set('/file1.ts', { content: 'a', timestamp: Date.now(), offset: undefined, limit: undefined });
    cache.set('/file2.ts', { content: 'b', timestamp: Date.now(), offset: undefined, limit: undefined });

    assert(cache.size === 2, '应该有2个条目');

    cache.clear();
    assert(cache.size === 0, '应该已清空');
  });

  await test('应该支持遍历', async () => {
    const cache = new FileStateCache(10, 1024 * 1024);

    cache.set('/file1.ts', { content: 'a', timestamp: Date.now(), offset: undefined, limit: undefined });
    cache.set('/file2.ts', { content: 'b', timestamp: Date.now(), offset: undefined, limit: undefined });

    const keys = [...cache.keys()];
    assert(keys.length === 2, '应该有2个键');
  });

  console.log('\n所有测试通过！');
})();
