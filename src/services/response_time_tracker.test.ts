/**
 * TDD: ResponseTimeTracker 测试
 *
 * 覆盖：
 * - record 直接记录计时
 * - count 返回记录数
 * - timings 返回所有记录的副本
 * - avgTtftMs 平均 TTFT
 * - avgTotalMs 平均总响应时间
 * - avgThroughput tokens/sec 计算
 * - percentileTtft P50/P95
 * - startRequest/firstToken/endRequest 进行中请求计时
 * - endRequest 未标记 firstToken 时 ttft=totalMs
 * - reset 清空记录
 * - formatSummary 无记录时返回占位符
 * - formatSummary 有记录时包含统计数据
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { ResponseTimeTracker } from './response_time_tracker';

afterEach(() => {
  vi.useRealTimers();
});

describe('ResponseTimeTracker.record and count', () => {
  it('count starts at 0', () => {
    const t = new ResponseTimeTracker();
    expect(t.count()).toBe(0);
  });

  it('count increases after record', () => {
    const t = new ResponseTimeTracker();
    t.record({ ttftMs: 100, totalMs: 500, outputTokens: 50 });
    expect(t.count()).toBe(1);
  });

  it('timings returns copy of all records', () => {
    const t = new ResponseTimeTracker();
    t.record({ ttftMs: 100, totalMs: 500, outputTokens: 50 });
    const ts = t.timings();
    expect(ts).toHaveLength(1);
    expect(ts[0].ttftMs).toBe(100);
    expect(ts[0].totalMs).toBe(500);
    expect(ts[0].outputTokens).toBe(50);
  });

  it('timings returns snapshot (mutation does not affect tracker)', () => {
    const t = new ResponseTimeTracker();
    t.record({ ttftMs: 100, totalMs: 500, outputTokens: 50 });
    const ts = t.timings();
    ts[0].ttftMs = 9999;
    expect(t.timings()[0].ttftMs).toBe(100);
  });
});

describe('ResponseTimeTracker averages', () => {
  it('avgTtftMs returns 0 when no records', () => {
    const t = new ResponseTimeTracker();
    expect(t.avgTtftMs()).toBe(0);
  });

  it('avgTtftMs averages correctly', () => {
    const t = new ResponseTimeTracker();
    t.record({ ttftMs: 100, totalMs: 500, outputTokens: 0 });
    t.record({ ttftMs: 200, totalMs: 600, outputTokens: 0 });
    t.record({ ttftMs: 300, totalMs: 700, outputTokens: 0 });
    expect(t.avgTtftMs()).toBe(200);
  });

  it('avgTotalMs returns 0 when no records', () => {
    const t = new ResponseTimeTracker();
    expect(t.avgTotalMs()).toBe(0);
  });

  it('avgTotalMs averages correctly', () => {
    const t = new ResponseTimeTracker();
    t.record({ ttftMs: 0, totalMs: 400, outputTokens: 0 });
    t.record({ ttftMs: 0, totalMs: 600, outputTokens: 0 });
    expect(t.avgTotalMs()).toBe(500);
  });
});

describe('ResponseTimeTracker.avgThroughput', () => {
  it('returns 0 when no records', () => {
    const t = new ResponseTimeTracker();
    expect(t.avgThroughput()).toBe(0);
  });

  it('calculates throughput correctly', () => {
    const t = new ResponseTimeTracker();
    // gen time = totalMs - ttftMs = 500 - 100 = 400ms
    // throughput = 100 tokens / 0.4s = 250 tokens/s
    t.record({ ttftMs: 100, totalMs: 500, outputTokens: 100 });
    expect(t.avgThroughput()).toBeCloseTo(250, 0);
  });

  it('skips records with zero gen time', () => {
    const t = new ResponseTimeTracker();
    t.record({ ttftMs: 500, totalMs: 500, outputTokens: 100 }); // gen time = 0, skipped
    t.record({ ttftMs: 100, totalMs: 500, outputTokens: 200 }); // gen time = 400ms
    const throughput = t.avgThroughput();
    // only second record counts: 200 tokens / 0.4s = 500
    expect(throughput).toBeCloseTo(500, 0);
  });
});

describe('ResponseTimeTracker.percentileTtft', () => {
  it('returns 0 when no records', () => {
    const t = new ResponseTimeTracker();
    expect(t.percentileTtft(50)).toBe(0);
  });

  it('P50 is median', () => {
    const t = new ResponseTimeTracker();
    for (const ms of [100, 200, 300, 400, 500]) {
      t.record({ ttftMs: ms, totalMs: 1000, outputTokens: 0 });
    }
    expect(t.percentileTtft(50)).toBe(300);
  });

  it('P95 is near max for large set', () => {
    const t = new ResponseTimeTracker();
    for (let i = 1; i <= 100; i++) {
      t.record({ ttftMs: i * 10, totalMs: 2000, outputTokens: 0 });
    }
    expect(t.percentileTtft(95)).toBe(950);
  });
});

describe('ResponseTimeTracker startRequest/firstToken/endRequest', () => {
  it('endRequest records timing', () => {
    vi.useFakeTimers();
    const t = new ResponseTimeTracker();
    const id = t.startRequest();
    vi.advanceTimersByTime(200);
    t.firstToken(id);
    vi.advanceTimersByTime(300);
    t.endRequest(id, 100);
    expect(t.count()).toBe(1);
    const ts = t.timings();
    expect(ts[0].ttftMs).toBe(200);
    expect(ts[0].totalMs).toBe(500);
    expect(ts[0].outputTokens).toBe(100);
  });

  it('endRequest without firstToken sets ttft=totalMs', () => {
    vi.useFakeTimers();
    const t = new ResponseTimeTracker();
    const id = t.startRequest();
    vi.advanceTimersByTime(400);
    t.endRequest(id, 50);
    const ts = t.timings();
    expect(ts[0].ttftMs).toBe(ts[0].totalMs);
  });

  it('endRequest with unknown id is no-op', () => {
    const t = new ResponseTimeTracker();
    t.endRequest('nonexistent', 50);
    expect(t.count()).toBe(0);
  });
});

describe('ResponseTimeTracker.reset', () => {
  it('clears all records', () => {
    const t = new ResponseTimeTracker();
    t.record({ ttftMs: 100, totalMs: 500, outputTokens: 50 });
    t.reset();
    expect(t.count()).toBe(0);
    expect(t.timings()).toHaveLength(0);
  });

  it('clears pending requests', () => {
    vi.useFakeTimers();
    const t = new ResponseTimeTracker();
    const id = t.startRequest();
    t.reset();
    vi.advanceTimersByTime(500);
    t.endRequest(id, 10);
    expect(t.count()).toBe(0); // request was cleared with reset
  });
});

describe('ResponseTimeTracker.formatSummary', () => {
  it('returns placeholder when no records', () => {
    const t = new ResponseTimeTracker();
    const s = t.formatSummary();
    expect(s).toMatch(/0|无|暂无/);
  });

  it('includes count and stats when records present', () => {
    const t = new ResponseTimeTracker();
    t.record({ ttftMs: 150, totalMs: 600, outputTokens: 80 });
    const s = t.formatSummary();
    expect(s).toContain('1');
    expect(s).toMatch(/150|TTFT|ttft/i);
  });
});
