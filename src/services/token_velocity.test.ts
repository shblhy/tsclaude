import { describe, it, expect } from 'vitest';
import { TokenVelocityTracker } from './token_velocity.js';

describe('TokenVelocityTracker', () => {
  describe('recordTurn / turnCount', () => {
    it('starts with 0 turns', () => {
      const tracker = new TokenVelocityTracker(200_000);
      expect(tracker.turnCount).toBe(0);
    });

    it('increments turnCount after recordTurn', () => {
      const tracker = new TokenVelocityTracker(200_000);
      tracker.recordTurn(1000, 500);
      expect(tracker.turnCount).toBe(1);
    });

    it('accumulates multiple turns', () => {
      const tracker = new TokenVelocityTracker(200_000);
      tracker.recordTurn(1000, 500);
      tracker.recordTurn(2000, 800);
      expect(tracker.turnCount).toBe(2);
    });
  });

  describe('getReport', () => {
    it('returns null when no turns', () => {
      const tracker = new TokenVelocityTracker(200_000);
      expect(tracker.getReport()).toBeNull();
    });

    it('returns report with correct turnCount', () => {
      const tracker = new TokenVelocityTracker(200_000);
      tracker.recordTurn(1000, 500);
      tracker.recordTurn(2000, 500);
      const report = tracker.getReport()!;
      expect(report.turnCount).toBe(2);
    });

    it('totalTokensUsed sums input+output across all turns', () => {
      const tracker = new TokenVelocityTracker(200_000);
      tracker.recordTurn(1000, 500);  // 1500
      tracker.recordTurn(2000, 800);  // 2800
      const report = tracker.getReport()!;
      expect(report.totalTokensUsed).toBe(4300);
    });

    it('avgTokensPerTurn is rounded average', () => {
      const tracker = new TokenVelocityTracker(200_000);
      tracker.recordTurn(1000, 500);  // 1500
      tracker.recordTurn(2000, 500);  // 2500
      const report = tracker.getReport()!;
      expect(report.avgTokensPerTurn).toBe(2000);
    });

    it('usagePercent is percentage of window used', () => {
      const tracker = new TokenVelocityTracker(10_000);
      tracker.recordTurn(3000, 2000);  // 5000 / 10000 = 50%
      const report = tracker.getReport()!;
      expect(report.usagePercent).toBe(50);
    });

    it('estimatedTurnsLeft based on average rate', () => {
      const tracker = new TokenVelocityTracker(10_000);
      tracker.recordTurn(1000, 1000);  // avg = 2000, used = 2000, remaining = 8000
      const report = tracker.getReport()!;
      // 8000 / 2000 = 4
      expect(report.estimatedTurnsLeft).toBe(4);
    });

    it('estimatedTurnsLeft is 0 when window exhausted', () => {
      const tracker = new TokenVelocityTracker(1000);
      tracker.recordTurn(600, 600);  // 1200 > 1000
      const report = tracker.getReport()!;
      expect(report.estimatedTurnsLeft).toBe(0);
    });

    it('shouldWarnCompaction is false below 70%', () => {
      const tracker = new TokenVelocityTracker(10_000);
      tracker.recordTurn(3000, 3000);  // 6000 / 10000 = 60%
      const report = tracker.getReport()!;
      expect(report.shouldWarnCompaction).toBe(false);
    });

    it('shouldWarnCompaction is true at 70% or above', () => {
      const tracker = new TokenVelocityTracker(10_000);
      tracker.recordTurn(4000, 3000);  // 7000 / 10000 = 70%
      const report = tracker.getReport()!;
      expect(report.shouldWarnCompaction).toBe(true);
    });

    it('report includes windowSize', () => {
      const tracker = new TokenVelocityTracker(200_000);
      tracker.recordTurn(1000, 500);
      const report = tracker.getReport()!;
      expect(report.windowSize).toBe(200_000);
    });
  });

  describe('formatReport', () => {
    it('returns no-data message when no turns', () => {
      const tracker = new TokenVelocityTracker(200_000);
      const text = tracker.formatReport();
      expect(text.length).toBeGreaterThan(0);
    });

    it('includes total usage and window size', () => {
      const tracker = new TokenVelocityTracker(10_000);
      tracker.recordTurn(1000, 500);
      const text = tracker.formatReport();
      expect(text).toContain('1,500');
    });

    it('includes turn count', () => {
      const tracker = new TokenVelocityTracker(10_000);
      tracker.recordTurn(1000, 500);
      tracker.recordTurn(1000, 500);
      expect(tracker.formatReport()).toContain('2');
    });

    it('includes compaction warning when usage >= 70%', () => {
      const tracker = new TokenVelocityTracker(10_000);
      tracker.recordTurn(4000, 3500);  // 7500 / 10000 = 75%
      expect(tracker.formatReport()).toContain('compact');
    });
  });

  describe('reset', () => {
    it('clears all turns', () => {
      const tracker = new TokenVelocityTracker(200_000);
      tracker.recordTurn(1000, 500);
      tracker.reset();
      expect(tracker.turnCount).toBe(0);
      expect(tracker.getReport()).toBeNull();
    });
  });
});
