/**
 * TDD 测试：ToolConcurrencyLimiter
 *
 * 对应 Claude Code StreamingToolExecutor 的并发控制逻辑
 * 限制同时运行的工具调用数量，非并发安全工具独占执行
 */
import { describe, it, expect } from 'vitest';
import { ToolConcurrencyLimiter } from './tool_concurrency_limiter.js';

describe('ToolConcurrencyLimiter', () => {
  // ── constructor / defaults ────────────────────────────────────────────────

  it('default maxConcurrent is 10', () => {
    const limiter = new ToolConcurrencyLimiter();
    expect(limiter.maxConcurrent).toBe(10);
  });

  it('accepts custom maxConcurrent', () => {
    const limiter = new ToolConcurrencyLimiter(5);
    expect(limiter.maxConcurrent).toBe(5);
  });

  // ── acquire / release ─────────────────────────────────────────────────────

  it('acquire increments activeCount', () => {
    const limiter = new ToolConcurrencyLimiter(3);
    limiter.acquire('read1');
    expect(limiter.activeCount).toBe(1);
  });

  it('release decrements activeCount', () => {
    const limiter = new ToolConcurrencyLimiter(3);
    limiter.acquire('read1');
    limiter.release('read1');
    expect(limiter.activeCount).toBe(0);
  });

  it('canAcquire returns true when below limit', () => {
    const limiter = new ToolConcurrencyLimiter(3);
    limiter.acquire('a');
    limiter.acquire('b');
    expect(limiter.canAcquire()).toBe(true);
  });

  it('canAcquire returns false when at limit', () => {
    const limiter = new ToolConcurrencyLimiter(2);
    limiter.acquire('a');
    limiter.acquire('b');
    expect(limiter.canAcquire()).toBe(false);
  });

  // ── non-concurrent-safe tools ─────────────────────────────────────────────

  it('isExclusiveLocked returns false initially', () => {
    const limiter = new ToolConcurrencyLimiter();
    expect(limiter.isExclusiveLocked).toBe(false);
  });

  it('acquireExclusive sets isExclusiveLocked', () => {
    const limiter = new ToolConcurrencyLimiter();
    limiter.acquireExclusive('bash1');
    expect(limiter.isExclusiveLocked).toBe(true);
  });

  it('releaseExclusive clears isExclusiveLocked', () => {
    const limiter = new ToolConcurrencyLimiter();
    limiter.acquireExclusive('bash1');
    limiter.releaseExclusive('bash1');
    expect(limiter.isExclusiveLocked).toBe(false);
  });

  it('canAcquireExclusive returns false when exclusive lock held', () => {
    const limiter = new ToolConcurrencyLimiter();
    limiter.acquireExclusive('bash1');
    expect(limiter.canAcquireExclusive()).toBe(false);
  });

  it('canAcquireExclusive returns false when any regular slot active', () => {
    const limiter = new ToolConcurrencyLimiter();
    limiter.acquire('read1');
    expect(limiter.canAcquireExclusive()).toBe(false);
  });

  it('canAcquireExclusive returns true when idle', () => {
    const limiter = new ToolConcurrencyLimiter();
    expect(limiter.canAcquireExclusive()).toBe(true);
  });

  // ── activeIds ─────────────────────────────────────────────────────────────

  it('activeIds returns set of acquired ids', () => {
    const limiter = new ToolConcurrencyLimiter(5);
    limiter.acquire('read1');
    limiter.acquire('read2');
    const ids = limiter.activeIds;
    expect(ids.has('read1')).toBe(true);
    expect(ids.has('read2')).toBe(true);
    expect(ids.size).toBe(2);
  });

  it('activeIds excludes released ids', () => {
    const limiter = new ToolConcurrencyLimiter(5);
    limiter.acquire('read1');
    limiter.release('read1');
    expect(limiter.activeIds.has('read1')).toBe(false);
  });

  // ── releaseAll ────────────────────────────────────────────────────────────

  it('releaseAll clears all active slots', () => {
    const limiter = new ToolConcurrencyLimiter(5);
    limiter.acquire('a');
    limiter.acquire('b');
    limiter.acquireExclusive('c');
    limiter.releaseAll();
    expect(limiter.activeCount).toBe(0);
    expect(limiter.isExclusiveLocked).toBe(false);
  });

  // ── duplicate acquire guard ────────────────────────────────────────────────

  it('duplicate acquire with same id does not double-count', () => {
    const limiter = new ToolConcurrencyLimiter(5);
    limiter.acquire('read1');
    limiter.acquire('read1');
    expect(limiter.activeCount).toBe(1);
  });
});
