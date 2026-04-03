/**
 * TDD: ToolUsageStore 测试
 *
 * 覆盖：
 * - record 新工具首次记录
 * - record 累计相同工具的调用次数/成功/错误/耗时
 * - record 错误调用增加 errorCount
 * - getStats 返回指定工具统计
 * - getStats 不存在的工具返回 null
 * - getAll 按调用次数降序排列
 * - getTopTools 限制返回数量
 * - toolCount 工具数量
 * - flush + 新实例加载 跨会话持久化
 * - isDirty 只有 record 后才 flush 写磁盘
 * - reset 清除内存统计
 * - formatReport 空时返回占位符
 * - formatReport 非空时包含工具名和调用次数
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { ToolUsageStore } from './tool_usage_store';

let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tus-test-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('ToolUsageStore.record', () => {
  it('creates new entry on first record', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Bash', durationMs: 100, isError: false });
    const stats = store.getStats('Bash');
    expect(stats).not.toBeNull();
    expect(stats!.callCount).toBe(1);
    expect(stats!.successCount).toBe(1);
    expect(stats!.errorCount).toBe(0);
    expect(stats!.totalDurationMs).toBe(100);
    expect(stats!.avgDurationMs).toBe(100);
  });

  it('accumulates calls for same tool', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Read', durationMs: 50, isError: false });
    store.record({ toolName: 'Read', durationMs: 150, isError: false });
    const stats = store.getStats('Read');
    expect(stats!.callCount).toBe(2);
    expect(stats!.successCount).toBe(2);
    expect(stats!.totalDurationMs).toBe(200);
    expect(stats!.avgDurationMs).toBe(100);
  });

  it('increments errorCount for error calls', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Bash', durationMs: 10, isError: false });
    store.record({ toolName: 'Bash', durationMs: 10, isError: true });
    const stats = store.getStats('Bash');
    expect(stats!.successCount).toBe(1);
    expect(stats!.errorCount).toBe(1);
    expect(stats!.callCount).toBe(2);
  });

  it('tracks multiple different tools independently', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Bash', durationMs: 100, isError: false });
    store.record({ toolName: 'Read', durationMs: 50, isError: false });
    expect(store.getStats('Bash')!.callCount).toBe(1);
    expect(store.getStats('Read')!.callCount).toBe(1);
    expect(store.toolCount).toBe(2);
  });
});

describe('ToolUsageStore.getStats', () => {
  it('returns null for unknown tool', () => {
    const store = new ToolUsageStore(tmpDir);
    expect(store.getStats('NonExistent')).toBeNull();
  });
});

describe('ToolUsageStore.getAll', () => {
  it('returns tools sorted by callCount descending', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'LowUse', durationMs: 10, isError: false });
    store.record({ toolName: 'HighUse', durationMs: 10, isError: false });
    store.record({ toolName: 'HighUse', durationMs: 10, isError: false });
    store.record({ toolName: 'HighUse', durationMs: 10, isError: false });
    const all = store.getAll();
    expect(all[0].toolName).toBe('HighUse');
    expect(all[1].toolName).toBe('LowUse');
  });

  it('returns empty array when no tools recorded', () => {
    const store = new ToolUsageStore(tmpDir);
    expect(store.getAll()).toEqual([]);
  });
});

describe('ToolUsageStore.getTopTools', () => {
  it('returns top N tools', () => {
    const store = new ToolUsageStore(tmpDir);
    for (const name of ['A', 'B', 'C', 'D', 'E']) {
      store.record({ toolName: name, durationMs: 10, isError: false });
    }
    const top3 = store.getTopTools(3);
    expect(top3.length).toBe(3);
  });

  it('returns all tools when N > toolCount', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Only', durationMs: 10, isError: false });
    expect(store.getTopTools(10).length).toBe(1);
  });
});

describe('ToolUsageStore.flush and cross-session persistence', () => {
  it('flush writes data and new instance loads it', () => {
    const store1 = new ToolUsageStore(tmpDir);
    store1.record({ toolName: 'Bash', durationMs: 200, isError: false });
    store1.flush();

    const store2 = new ToolUsageStore(tmpDir);
    const stats = store2.getStats('Bash');
    expect(stats).not.toBeNull();
    expect(stats!.callCount).toBe(1);
    expect(stats!.totalDurationMs).toBe(200);
  });

  it('flush does nothing if not dirty (no record since last flush)', () => {
    const store = new ToolUsageStore(tmpDir);
    store.flush(); // should not create file
    const storePath = path.join(tmpDir, 'tool_usage.json');
    expect(fs.existsSync(storePath)).toBe(false);
  });

  it('flush is idempotent after first flush', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Read', durationMs: 50, isError: false });
    store.flush();
    store.flush(); // second flush should be no-op
    // Just verify no errors thrown and data still readable
    const store2 = new ToolUsageStore(tmpDir);
    expect(store2.getStats('Read')!.callCount).toBe(1);
  });
});

describe('ToolUsageStore.reset', () => {
  it('clears in-memory stats', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Bash', durationMs: 100, isError: false });
    store.reset();
    expect(store.getAll()).toEqual([]);
    expect(store.toolCount).toBe(0);
  });

  it('does not delete disk data on reset', () => {
    const store1 = new ToolUsageStore(tmpDir);
    store1.record({ toolName: 'Bash', durationMs: 100, isError: false });
    store1.flush();
    store1.reset();

    // Disk data still exists - new instance loads it
    const store2 = new ToolUsageStore(tmpDir);
    expect(store2.getStats('Bash')).not.toBeNull();
  });
});

describe('ToolUsageStore.formatReport', () => {
  it('returns placeholder when no stats', () => {
    const store = new ToolUsageStore(tmpDir);
    const report = store.formatReport();
    expect(report).toContain('无');
  });

  it('includes tool name in report', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'MyTool', durationMs: 100, isError: false });
    const report = store.formatReport();
    expect(report).toContain('MyTool');
  });

  it('includes call count in report', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Bash', durationMs: 100, isError: false });
    store.record({ toolName: 'Bash', durationMs: 200, isError: false });
    const report = store.formatReport();
    expect(report).toContain('2');
  });

  it('shows total tools and calls summary', () => {
    const store = new ToolUsageStore(tmpDir);
    store.record({ toolName: 'Bash', durationMs: 100, isError: false });
    store.record({ toolName: 'Read', durationMs: 50, isError: false });
    const report = store.formatReport();
    expect(report).toContain('2');
  });
});
