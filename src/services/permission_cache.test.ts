/**
 * TDD: PermissionCache 测试
 *
 * 覆盖：
 * - set/get 路径级精确匹配 allow/deny
 * - get 未设置路径返回 undefined
 * - setToolPolicy/get 工具级策略
 * - setDirectoryPolicy/get 目录级前缀匹配
 * - 优先级：路径级 > 目录级 > 工具级
 * - 最长匹配目录优先
 * - clearTool 清除指定工具缓存
 * - clearAll 清除所有缓存
 * - stats 统计条目数/allow/deny 计数
 * - formatSummary 包含条目数和工具策略
 * - TTL 过期后返回 undefined
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { PermissionCache } from './permission_cache';

describe('PermissionCache.set/get path-level', () => {
  it('returns allow after set allow', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/project/foo.ts', 'allow');
    expect(cache.get('Bash', '/project/foo.ts')).toBe('allow');
  });

  it('returns deny after set deny', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/project/bar.ts', 'deny');
    expect(cache.get('Bash', '/project/bar.ts')).toBe('deny');
  });

  it('returns undefined for unknown tool', () => {
    const cache = new PermissionCache();
    expect(cache.get('Read', '/project/foo.ts')).toBeUndefined();
  });

  it('returns undefined for unknown path on known tool', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/project/foo.ts', 'allow');
    expect(cache.get('Bash', '/project/other.ts')).toBeUndefined();
  });

  it('overrides previous decision for same path', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/project/foo.ts', 'allow');
    cache.set('Bash', '/project/foo.ts', 'deny');
    expect(cache.get('Bash', '/project/foo.ts')).toBe('deny');
  });

  it('handles undefined path with __no_path__ key', () => {
    const cache = new PermissionCache();
    cache.set('Read', undefined, 'allow');
    expect(cache.get('Read', undefined)).toBe('allow');
  });
});

describe('PermissionCache.setToolPolicy', () => {
  it('returns tool policy when no path entry', () => {
    const cache = new PermissionCache();
    cache.setToolPolicy('WebSearch', 'allow');
    expect(cache.get('WebSearch', '/any/path.txt')).toBe('allow');
  });

  it('tool policy applies to all paths', () => {
    const cache = new PermissionCache();
    cache.setToolPolicy('Glob', 'deny');
    expect(cache.get('Glob', '/a/b/c.ts')).toBe('deny');
    expect(cache.get('Glob', '/x/y/z.go')).toBe('deny');
  });
});

describe('PermissionCache.setDirectoryPolicy', () => {
  it('returns dir policy for path under directory', () => {
    const cache = new PermissionCache();
    cache.setDirectoryPolicy('Edit', '/project/src', 'allow');
    expect(cache.get('Edit', '/project/src/main.ts')).toBe('allow');
  });

  it('does not match path not under directory', () => {
    const cache = new PermissionCache();
    cache.setDirectoryPolicy('Edit', '/project/src', 'allow');
    expect(cache.get('Edit', '/project/test/main.ts')).toBeUndefined();
  });

  it('requires trailing slash separator for prefix match', () => {
    const cache = new PermissionCache();
    cache.setDirectoryPolicy('Edit', '/project/src', 'allow');
    // /project/srcdocs does NOT match /project/src
    expect(cache.get('Edit', '/project/srcdocs/main.ts')).toBeUndefined();
  });
});

describe('PermissionCache priority', () => {
  it('path-level beats directory-level', () => {
    const cache = new PermissionCache();
    cache.setDirectoryPolicy('Edit', '/project/src', 'deny');
    cache.set('Edit', '/project/src/main.ts', 'allow');
    expect(cache.get('Edit', '/project/src/main.ts')).toBe('allow');
  });

  it('path-level beats tool-level', () => {
    const cache = new PermissionCache();
    cache.setToolPolicy('Edit', 'deny');
    cache.set('Edit', '/project/src/main.ts', 'allow');
    expect(cache.get('Edit', '/project/src/main.ts')).toBe('allow');
  });

  it('directory-level beats tool-level', () => {
    const cache = new PermissionCache();
    cache.setToolPolicy('Edit', 'deny');
    cache.setDirectoryPolicy('Edit', '/project/src', 'allow');
    expect(cache.get('Edit', '/project/src/main.ts')).toBe('allow');
  });

  it('longer directory wins over shorter directory', () => {
    const cache = new PermissionCache();
    cache.setDirectoryPolicy('Edit', '/project', 'deny');
    cache.setDirectoryPolicy('Edit', '/project/src', 'allow');
    expect(cache.get('Edit', '/project/src/main.ts')).toBe('allow');
  });
});

describe('PermissionCache.clearTool', () => {
  it('clears path, directory, and tool policies for given tool', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/project/foo.ts', 'allow');
    cache.setToolPolicy('Bash', 'deny');
    cache.setDirectoryPolicy('Bash', '/project', 'allow');
    cache.clearTool('Bash');
    expect(cache.get('Bash', '/project/foo.ts')).toBeUndefined();
  });

  it('does not affect other tools', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/project/foo.ts', 'allow');
    cache.set('Read', '/project/foo.ts', 'allow');
    cache.clearTool('Bash');
    expect(cache.get('Read', '/project/foo.ts')).toBe('allow');
  });
});

describe('PermissionCache.clearAll', () => {
  it('clears all tools after clearAll', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/project/foo.ts', 'allow');
    cache.setToolPolicy('Read', 'deny');
    cache.clearAll();
    expect(cache.get('Bash', '/project/foo.ts')).toBeUndefined();
    expect(cache.get('Read', '/any/path')).toBeUndefined();
  });
});

describe('PermissionCache.stats', () => {
  it('returns zero counts when empty', () => {
    const cache = new PermissionCache();
    const s = cache.stats();
    expect(s.totalEntries).toBe(0);
    expect(s.allowCount).toBe(0);
    expect(s.denyCount).toBe(0);
  });

  it('counts allow and deny correctly', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/a/b.ts', 'allow');
    cache.set('Bash', '/a/c.ts', 'deny');
    cache.set('Read', '/d/e.ts', 'allow');
    const s = cache.stats();
    expect(s.totalEntries).toBe(3);
    expect(s.allowCount).toBe(2);
    expect(s.denyCount).toBe(1);
  });
});

describe('PermissionCache.formatSummary', () => {
  it('contains entry count', () => {
    const cache = new PermissionCache();
    cache.set('Bash', '/foo.ts', 'allow');
    const summary = cache.formatSummary();
    expect(summary).toContain('1');
  });

  it('contains tool policy info when tool policy set', () => {
    const cache = new PermissionCache();
    cache.setToolPolicy('Read', 'allow');
    const summary = cache.formatSummary();
    expect(summary).toContain('Read');
  });
});

describe('PermissionCache TTL', () => {
  it('returns decision before TTL expires', () => {
    const cache = new PermissionCache({ ttlMs: 5000 });
    cache.set('Bash', '/foo.ts', 'allow');
    expect(cache.get('Bash', '/foo.ts')).toBe('allow');
  });

  it('returns undefined after TTL expires', () => {
    vi.useFakeTimers();
    const cache = new PermissionCache({ ttlMs: 1000 });
    cache.set('Bash', '/foo.ts', 'allow');
    vi.advanceTimersByTime(1001);
    expect(cache.get('Bash', '/foo.ts')).toBeUndefined();
    vi.useRealTimers();
  });
});
