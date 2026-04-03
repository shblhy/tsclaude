import { describe, it, expect } from 'vitest';
import { ToolCallStats } from './tool_call_stats.js';

describe('ToolCallStats', () => {
  describe('record', () => {
    it('starts with zero total calls', () => {
      const stats = new ToolCallStats();
      expect(stats.totalCalls()).toBe(0);
    });

    it('records a completed call', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 10, isError: false });
      expect(stats.totalCalls()).toBe(1);
    });

    it('counts multiple records', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 10, isError: false });
      stats.record({ toolName: 'Bash', durationMs: 50, isError: false });
      expect(stats.totalCalls()).toBe(2);
    });

    it('counts error calls', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Bash', durationMs: 100, isError: true });
      expect(stats.totalErrors()).toBe(1);
    });

    it('totalErrors counts only errors', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 10, isError: false });
      stats.record({ toolName: 'Bash', durationMs: 50, isError: true });
      stats.record({ toolName: 'Edit', durationMs: 20, isError: false });
      expect(stats.totalErrors()).toBe(1);
    });

    it('totalDurationMs sums all durations', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 10, isError: false });
      stats.record({ toolName: 'Bash', durationMs: 50, isError: false });
      expect(stats.totalDurationMs()).toBe(60);
    });
  });

  describe('startCall / endCall', () => {
    it('startCall returns a unique id string', () => {
      const stats = new ToolCallStats();
      const id1 = stats.startCall('Read');
      const id2 = stats.startCall('Bash');
      expect(typeof id1).toBe('string');
      expect(id1).not.toBe(id2);
    });

    it('endCall adds to records', () => {
      const stats = new ToolCallStats();
      const id = stats.startCall('Read');
      stats.endCall(id, false);
      expect(stats.totalCalls()).toBe(1);
    });

    it('endCall with isError=true counted in totalErrors', () => {
      const stats = new ToolCallStats();
      const id = stats.startCall('Bash');
      stats.endCall(id, true);
      expect(stats.totalErrors()).toBe(1);
    });

    it('endCall with unknown id is no-op', () => {
      const stats = new ToolCallStats();
      expect(() => stats.endCall('nonexistent-id', false)).not.toThrow();
      expect(stats.totalCalls()).toBe(0);
    });

    it('durationMs is non-negative after endCall', () => {
      const stats = new ToolCallStats();
      const id = stats.startCall('Read');
      stats.endCall(id, false);
      expect(stats.records()[0].durationMs).toBeGreaterThanOrEqual(0);
    });
  });

  describe('records', () => {
    it('returns a copy (mutation does not affect internal state)', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 10, isError: false });
      const recs = stats.records();
      recs.push({ toolName: 'Fake', durationMs: 999, isError: false, timestamp: 0 });
      expect(stats.totalCalls()).toBe(1);
    });

    it('record includes toolName, durationMs, isError, timestamp fields', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Bash', durationMs: 42, isError: false });
      const rec = stats.records()[0];
      expect(rec).toHaveProperty('toolName', 'Bash');
      expect(rec).toHaveProperty('durationMs', 42);
      expect(rec).toHaveProperty('isError', false);
      expect(rec).toHaveProperty('timestamp');
    });
  });

  describe('summaryByTool', () => {
    it('returns empty array when no records', () => {
      const stats = new ToolCallStats();
      expect(stats.summaryByTool()).toEqual([]);
    });

    it('groups by tool name', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 10, isError: false });
      stats.record({ toolName: 'Read', durationMs: 20, isError: false });
      stats.record({ toolName: 'Bash', durationMs: 50, isError: true });
      const summary = stats.summaryByTool();
      expect(summary.length).toBe(2);
      const readSummary = summary.find(s => s.toolName === 'Read')!;
      expect(readSummary.callCount).toBe(2);
      expect(readSummary.errorCount).toBe(0);
      expect(readSummary.totalDurationMs).toBe(30);
      expect(readSummary.avgDurationMs).toBe(15);
    });

    it('sorts by callCount descending', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Bash', durationMs: 10, isError: false });
      stats.record({ toolName: 'Read', durationMs: 5, isError: false });
      stats.record({ toolName: 'Read', durationMs: 5, isError: false });
      const summary = stats.summaryByTool();
      expect(summary[0].toolName).toBe('Read');
    });

    it('counts errors per tool', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Bash', durationMs: 10, isError: true });
      stats.record({ toolName: 'Bash', durationMs: 20, isError: false });
      const bashSummary = stats.summaryByTool().find(s => s.toolName === 'Bash')!;
      expect(bashSummary.errorCount).toBe(1);
    });
  });

  describe('reset', () => {
    it('clears all records', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 10, isError: false });
      stats.reset();
      expect(stats.totalCalls()).toBe(0);
      expect(stats.records()).toEqual([]);
    });

    it('resets pending calls too', () => {
      const stats = new ToolCallStats();
      const id = stats.startCall('Bash');
      stats.reset();
      // After reset, endCall with old id should be no-op
      stats.endCall(id, false);
      expect(stats.totalCalls()).toBe(0);
    });
  });

  describe('formatSummary', () => {
    it('returns message when no records', () => {
      const stats = new ToolCallStats();
      const summary = stats.formatSummary();
      expect(summary.length).toBeGreaterThan(0);
      expect(summary).toContain('0');
    });

    it('returns multiline string with tool data', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 100, isError: false });
      stats.record({ toolName: 'Bash', durationMs: 500, isError: false });
      const summary = stats.formatSummary();
      expect(summary).toContain('Read');
      expect(summary).toContain('Bash');
    });

    it('includes total call count', () => {
      const stats = new ToolCallStats();
      stats.record({ toolName: 'Read', durationMs: 10, isError: false });
      stats.record({ toolName: 'Bash', durationMs: 20, isError: false });
      const summary = stats.formatSummary();
      expect(summary).toContain('2');
    });
  });
});
