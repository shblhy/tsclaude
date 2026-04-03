/**
 * TDD: RateLimitTracker 测试
 *
 * 覆盖：
 * - getInfo 初始返回 undefined
 * - update/getInfo 更新并获取信息
 * - isLimited 初始 false
 * - record429/isLimited 在等待期间返回 true
 * - record429/isLimited 等待期过后返回 false
 * - 配额耗尽时 isLimited 返回 true
 * - 配额未耗尽时 isLimited 返回 false
 * - getWaitMs 在限速中返回正值
 * - getWaitMs 未限速返回 0
 * - isNearLimit 在接近阈值时返回 true
 * - isNearLimit 未接近时返回 false
 * - get429Count 记录次数
 * - requestUsagePercent/tokenUsagePercent 计算百分比
 * - reset 清空所有状态
 * - formatStatus 无信息时返回说明文本
 * - formatStatus 有信息时包含统计数据
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { RateLimitTracker } from './rate_limit_tracker';

afterEach(() => {
  vi.useRealTimers();
});

const makeInfo = (overrides: Partial<{
  requestsRemaining: number;
  requestsLimit: number;
  tokensRemaining: number;
  tokensLimit: number;
  resetAtMs: number;
}> = {}) => ({
  requestsRemaining: 100,
  requestsLimit: 1000,
  tokensRemaining: 50000,
  tokensLimit: 100000,
  resetAtMs: Date.now() + 60000,
  ...overrides,
});

describe('RateLimitTracker.getInfo', () => {
  it('returns undefined initially', () => {
    const t = new RateLimitTracker();
    expect(t.getInfo()).toBeUndefined();
  });

  it('returns info after update', () => {
    const t = new RateLimitTracker();
    const info = makeInfo();
    t.update(info);
    expect(t.getInfo()).toEqual(info);
  });

  it('returns copy of info (isolation)', () => {
    const t = new RateLimitTracker();
    const info = makeInfo();
    t.update(info);
    const retrieved = t.getInfo()!;
    retrieved.requestsRemaining = 0;
    expect(t.getInfo()!.requestsRemaining).toBe(100);
  });
});

describe('RateLimitTracker.isLimited', () => {
  it('returns false initially', () => {
    const t = new RateLimitTracker();
    expect(t.isLimited()).toBe(false);
  });

  it('returns true during 429 wait period', () => {
    vi.useFakeTimers();
    const t = new RateLimitTracker();
    t.record429(5000);
    expect(t.isLimited()).toBe(true);
  });

  it('returns false after 429 wait period expires', () => {
    vi.useFakeTimers();
    const t = new RateLimitTracker();
    t.record429(1000);
    vi.advanceTimersByTime(1001);
    expect(t.isLimited()).toBe(false);
  });

  it('returns true when requests quota exhausted', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ requestsRemaining: 0, resetAtMs: Date.now() + 60000 }));
    expect(t.isLimited()).toBe(true);
  });

  it('returns true when tokens quota exhausted', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ tokensRemaining: 0, resetAtMs: Date.now() + 60000 }));
    expect(t.isLimited()).toBe(true);
  });

  it('returns false when quotas non-zero', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo());
    expect(t.isLimited()).toBe(false);
  });

  it('returns false when reset time has passed even with zero quota', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ requestsRemaining: 0, resetAtMs: Date.now() - 1000 }));
    expect(t.isLimited()).toBe(false);
  });
});

describe('RateLimitTracker.getWaitMs', () => {
  it('returns 0 when not limited', () => {
    const t = new RateLimitTracker();
    expect(t.getWaitMs()).toBe(0);
  });

  it('returns positive value during 429 wait', () => {
    vi.useFakeTimers();
    const t = new RateLimitTracker();
    t.record429(5000);
    expect(t.getWaitMs()).toBeGreaterThan(0);
  });

  it('returns positive value when quota exhausted', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ requestsRemaining: 0, resetAtMs: Date.now() + 30000 }));
    expect(t.getWaitMs()).toBeGreaterThan(0);
  });
});

describe('RateLimitTracker.isNearLimit', () => {
  it('returns false when no info', () => {
    const t = new RateLimitTracker();
    expect(t.isNearLimit()).toBe(false);
  });

  it('returns true when requests are near limit (< 10%)', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ requestsRemaining: 5, requestsLimit: 1000 }));
    expect(t.isNearLimit()).toBe(true);
  });

  it('returns true when tokens are near limit', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ tokensRemaining: 500, tokensLimit: 100000 }));
    expect(t.isNearLimit()).toBe(true);
  });

  it('returns false when well above threshold', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ requestsRemaining: 900, tokensRemaining: 90000 }));
    expect(t.isNearLimit()).toBe(false);
  });

  it('respects custom threshold parameter', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ requestsRemaining: 200, requestsLimit: 1000 }));
    expect(t.isNearLimit(0.25)).toBe(true);
    expect(t.isNearLimit(0.1)).toBe(false);
  });
});

describe('RateLimitTracker.get429Count', () => {
  it('starts at 0', () => {
    const t = new RateLimitTracker();
    expect(t.get429Count()).toBe(0);
  });

  it('increments each time record429 called', () => {
    const t = new RateLimitTracker();
    t.record429(1000);
    t.record429(2000);
    expect(t.get429Count()).toBe(2);
  });
});

describe('RateLimitTracker usage percentages', () => {
  it('requestUsagePercent returns 0 when no info', () => {
    const t = new RateLimitTracker();
    expect(t.requestUsagePercent()).toBe(0);
  });

  it('calculates requestUsagePercent correctly', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ requestsRemaining: 200, requestsLimit: 1000 }));
    expect(t.requestUsagePercent()).toBe(80);
  });

  it('calculates tokenUsagePercent correctly', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ tokensRemaining: 30000, tokensLimit: 100000 }));
    expect(t.tokenUsagePercent()).toBe(70);
  });
});

describe('RateLimitTracker.reset', () => {
  it('clears info', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo());
    t.reset();
    expect(t.getInfo()).toBeUndefined();
  });

  it('clears 429 state', () => {
    vi.useFakeTimers();
    const t = new RateLimitTracker();
    t.record429(5000);
    t.reset();
    expect(t.isLimited()).toBe(false);
    expect(t.get429Count()).toBe(0);
  });
});

describe('RateLimitTracker.formatStatus', () => {
  it('returns no-info message when no update', () => {
    const t = new RateLimitTracker();
    const s = t.formatStatus();
    expect(s).toMatch(/无信息|no info/i);
  });

  it('contains request stats after update', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo({ requestsRemaining: 500, requestsLimit: 1000 }));
    const s = t.formatStatus();
    expect(s).toContain('500');
    expect(s).toContain('1000');
  });

  it('mentions 429 count when nonzero', () => {
    const t = new RateLimitTracker();
    t.update(makeInfo());
    t.record429(100);
    const s = t.formatStatus();
    expect(s).toContain('429');
    expect(s).toContain('1');
  });
});
