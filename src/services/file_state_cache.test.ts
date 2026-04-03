/**
 * TDD: FileStateCache - 文件修改状态追踪缓存
 *
 * 对应 Claude Code 的 fileStateCache.ts
 * 跟踪文件是否被修改，用于 FileEdit/FileWrite 之后的状态同步
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { FileStateCache, FileState } from './file_state_cache.js';

describe('FileStateCache', () => {
  let cache: FileStateCache;

  beforeEach(() => {
    cache = new FileStateCache();
  });

  it('新路径初始状态为 unknown', () => {
    assert.strictEqual(cache.getState('/tmp/foo.ts'), FileState.Unknown);
  });

  it('markRead 设置状态为 clean', () => {
    cache.markRead('/tmp/foo.ts', 100);
    assert.strictEqual(cache.getState('/tmp/foo.ts'), FileState.Clean);
  });

  it('markModified 设置状态为 modified', () => {
    cache.markRead('/tmp/foo.ts', 100);
    cache.markModified('/tmp/foo.ts');
    assert.strictEqual(cache.getState('/tmp/foo.ts'), FileState.Modified);
  });

  it('markDeleted 设置状态为 deleted', () => {
    cache.markRead('/tmp/foo.ts', 100);
    cache.markDeleted('/tmp/foo.ts');
    assert.strictEqual(cache.getState('/tmp/foo.ts'), FileState.Deleted);
  });

  it('isClean 对 clean 文件返回 true', () => {
    cache.markRead('/tmp/foo.ts', 100);
    assert.strictEqual(cache.isClean('/tmp/foo.ts'), true);
  });

  it('isModified 对 modified 文件返回 true', () => {
    cache.markRead('/tmp/foo.ts', 100);
    cache.markModified('/tmp/foo.ts');
    assert.strictEqual(cache.isModified('/tmp/foo.ts'), true);
  });

  it('getSize 返回 markRead 时记录的文件大小', () => {
    cache.markRead('/tmp/foo.ts', 2048);
    assert.strictEqual(cache.getSize('/tmp/foo.ts'), 2048);
  });

  it('getSize 对未知路径返回 null', () => {
    assert.strictEqual(cache.getSize('/missing.ts'), null);
  });

  it('invalidate 清除指定路径的状态', () => {
    cache.markRead('/tmp/foo.ts', 100);
    cache.invalidate('/tmp/foo.ts');
    assert.strictEqual(cache.getState('/tmp/foo.ts'), FileState.Unknown);
  });

  it('getModifiedPaths 返回所有被修改的路径', () => {
    cache.markRead('/a.ts', 10);
    cache.markRead('/b.ts', 20);
    cache.markModified('/a.ts');
    const modified = cache.getModifiedPaths();
    assert.deepStrictEqual(modified, ['/a.ts']);
  });

  it('clear 清空所有状态', () => {
    cache.markRead('/a.ts', 10);
    cache.markModified('/a.ts');
    cache.clear();
    assert.strictEqual(cache.getState('/a.ts'), FileState.Unknown);
    assert.strictEqual(cache.getModifiedPaths().length, 0);
  });

  it('markRead 重置 modified 状态为 clean（重新读取后）', () => {
    cache.markRead('/a.ts', 10);
    cache.markModified('/a.ts');
    cache.markRead('/a.ts', 15);
    assert.strictEqual(cache.getState('/a.ts'), FileState.Clean);
    assert.strictEqual(cache.getSize('/a.ts'), 15);
  });
});
