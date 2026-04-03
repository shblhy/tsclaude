/**
 * TDD: ToolUsageQuotaTracker - 工具使用配额跟踪器
 *
 * 对应 Claude Code 的工具调用频率控制机制：
 * - 按工具名设置最大调用次数配额
 * - 超出配额时拒绝调用并记录
 * - 支持重置配额（新会话开始时）
 * - 提供使用统计报告
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ToolUsageQuotaTracker } from './tool_usage_quota_tracker.js';

describe('ToolUsageQuotaTracker', () => {
  let tracker: ToolUsageQuotaTracker;

  beforeEach(() => {
    tracker = new ToolUsageQuotaTracker({ defaultQuota: 10 });
  });

  describe('record and count', () => {
    it('records a tool call and increments count', () => {
      tracker.record('Bash');
      assert.equal(tracker.getCount('Bash'), 1);
    });

    it('counts multiple calls to the same tool', () => {
      tracker.record('Read');
      tracker.record('Read');
      tracker.record('Read');
      assert.equal(tracker.getCount('Read'), 3);
    });

    it('tracks different tools independently', () => {
      tracker.record('Bash');
      tracker.record('Read');
      tracker.record('Bash');
      assert.equal(tracker.getCount('Bash'), 2);
      assert.equal(tracker.getCount('Read'), 1);
    });

    it('returns 0 for unknown tool', () => {
      assert.equal(tracker.getCount('Write'), 0);
    });
  });

  describe('quota enforcement', () => {
    it('allows calls within quota', () => {
      const t = new ToolUsageQuotaTracker({ quotas: { Bash: 3 } });
      assert.equal(t.canUse('Bash'), true);
      t.record('Bash');
      t.record('Bash');
      assert.equal(t.canUse('Bash'), true);
    });

    it('denies calls exceeding quota', () => {
      const t = new ToolUsageQuotaTracker({ quotas: { Bash: 2 } });
      t.record('Bash');
      t.record('Bash');
      assert.equal(t.canUse('Bash'), false);
    });

    it('uses defaultQuota for unlisted tools', () => {
      const t = new ToolUsageQuotaTracker({ defaultQuota: 2 });
      t.record('UnknownTool');
      t.record('UnknownTool');
      assert.equal(t.canUse('UnknownTool'), false);
    });

    it('no quota limit when defaultQuota is Infinity', () => {
      const t = new ToolUsageQuotaTracker({ defaultQuota: Infinity });
      for (let i = 0; i < 1000; i++) t.record('Bash');
      assert.equal(t.canUse('Bash'), true);
    });
  });

  describe('reset', () => {
    it('reset clears all counts', () => {
      tracker.record('Bash');
      tracker.record('Read');
      tracker.reset();
      assert.equal(tracker.getCount('Bash'), 0);
      assert.equal(tracker.getCount('Read'), 0);
    });

    it('reset for specific tool only clears that tool', () => {
      tracker.record('Bash');
      tracker.record('Read');
      tracker.resetTool('Bash');
      assert.equal(tracker.getCount('Bash'), 0);
      assert.equal(tracker.getCount('Read'), 1);
    });
  });

  describe('stats', () => {
    it('getStats returns per-tool usage map', () => {
      tracker.record('Bash');
      tracker.record('Bash');
      tracker.record('Read');
      const stats = tracker.getStats();
      assert.equal(stats.get('Bash'), 2);
      assert.equal(stats.get('Read'), 1);
    });

    it('totalCalls returns sum of all tool calls', () => {
      tracker.record('Bash');
      tracker.record('Bash');
      tracker.record('Read');
      assert.equal(tracker.totalCalls, 3);
    });

    it('mostUsedTool returns tool with highest call count', () => {
      tracker.record('Bash');
      tracker.record('Bash');
      tracker.record('Read');
      assert.equal(tracker.mostUsedTool, 'Bash');
    });

    it('mostUsedTool returns null when no calls', () => {
      assert.equal(tracker.mostUsedTool, null);
    });
  });

  describe('exceeded tools', () => {
    it('getExceededTools lists tools over quota', () => {
      const t = new ToolUsageQuotaTracker({ quotas: { Bash: 1, Read: 5 } });
      t.record('Bash');
      t.record('Bash');
      const exceeded = t.getExceededTools();
      assert.ok(exceeded.includes('Bash'));
      assert.ok(!exceeded.includes('Read'));
    });
  });
});
