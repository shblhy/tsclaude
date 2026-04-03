import { describe, it, expect } from 'vitest';
import { TokenUsageTracker } from './token_usage_tracker.js';

describe('TokenUsageTracker', () => {
  describe('recordTurn', () => {
    it('starts with zero turns', () => {
      const tracker = new TokenUsageTracker();
      expect(tracker.turnCount()).toBe(0);
    });

    it('increments turnCount after recordTurn', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      expect(tracker.turnCount()).toBe(1);
    });

    it('accumulates multiple turns', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      tracker.recordTurn({ inputTokens: 200, outputTokens: 75 });
      expect(tracker.turnCount()).toBe(2);
    });
  });

  describe('totalInputTokens / totalOutputTokens', () => {
    it('sums input tokens across turns', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      tracker.recordTurn({ inputTokens: 200, outputTokens: 75 });
      expect(tracker.totalInputTokens()).toBe(300);
    });

    it('sums output tokens across turns', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      tracker.recordTurn({ inputTokens: 200, outputTokens: 75 });
      expect(tracker.totalOutputTokens()).toBe(125);
    });

    it('returns 0 when no turns', () => {
      const tracker = new TokenUsageTracker();
      expect(tracker.totalInputTokens()).toBe(0);
      expect(tracker.totalOutputTokens()).toBe(0);
    });
  });

  describe('cache token tracking', () => {
    it('defaults cacheReadTokens and cacheCreationTokens to 0', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      expect(tracker.totalCacheReadTokens()).toBe(0);
      expect(tracker.totalCacheCreationTokens()).toBe(0);
    });

    it('tracks cacheReadTokens', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50, cacheReadTokens: 30 });
      expect(tracker.totalCacheReadTokens()).toBe(30);
    });

    it('tracks cacheCreationTokens', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50, cacheCreationTokens: 20 });
      expect(tracker.totalCacheCreationTokens()).toBe(20);
    });
  });

  describe('totalTokens', () => {
    it('equals totalInput + totalOutput', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      tracker.recordTurn({ inputTokens: 200, outputTokens: 75 });
      expect(tracker.totalTokens()).toBe(425);
    });
  });

  describe('avgInputTokens / avgOutputTokens', () => {
    it('returns 0 when no turns', () => {
      const tracker = new TokenUsageTracker();
      expect(tracker.avgInputTokens()).toBe(0);
      expect(tracker.avgOutputTokens()).toBe(0);
    });

    it('computes rounded average input tokens', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      tracker.recordTurn({ inputTokens: 200, outputTokens: 50 });
      tracker.recordTurn({ inputTokens: 150, outputTokens: 50 });
      expect(tracker.avgInputTokens()).toBe(150);
    });

    it('computes rounded average output tokens', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 10 });
      tracker.recordTurn({ inputTokens: 100, outputTokens: 20 });
      expect(tracker.avgOutputTokens()).toBe(15);
    });
  });

  describe('turns', () => {
    it('returns snapshot copy', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      const t = tracker.turns();
      t.push({ inputTokens: 999, outputTokens: 999, cacheReadTokens: 0, cacheCreationTokens: 0, timestamp: 0 });
      expect(tracker.turnCount()).toBe(1);
    });

    it('each turn has timestamp', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      expect(typeof tracker.turns()[0].timestamp).toBe('number');
    });
  });

  describe('estimateCost', () => {
    it('returns 0 when no turns', () => {
      const tracker = new TokenUsageTracker();
      expect(tracker.estimateCost('sonnet')).toBe(0);
    });

    it('returns positive cost with tokens', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 1_000_000, outputTokens: 100_000 });
      const cost = tracker.estimateCost('sonnet');
      expect(cost).toBeGreaterThan(0);
    });

    it('opus costs more than haiku', () => {
      const tracker1 = new TokenUsageTracker();
      tracker1.recordTurn({ inputTokens: 100_000, outputTokens: 10_000 });
      const tracker2 = new TokenUsageTracker();
      tracker2.recordTurn({ inputTokens: 100_000, outputTokens: 10_000 });
      expect(tracker1.estimateCost('opus')).toBeGreaterThan(tracker2.estimateCost('haiku'));
    });
  });

  describe('reset', () => {
    it('clears all recorded turns', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      tracker.reset();
      expect(tracker.turnCount()).toBe(0);
      expect(tracker.totalTokens()).toBe(0);
    });
  });

  describe('formatSummary', () => {
    it('returns message when no turns', () => {
      const tracker = new TokenUsageTracker();
      const summary = tracker.formatSummary('sonnet');
      expect(summary.length).toBeGreaterThan(0);
      expect(summary).toContain('0');
    });

    it('includes turn count in summary', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100, outputTokens: 50 });
      tracker.recordTurn({ inputTokens: 200, outputTokens: 75 });
      expect(tracker.formatSummary('sonnet')).toContain('2');
    });

    it('includes cost estimate', () => {
      const tracker = new TokenUsageTracker();
      tracker.recordTurn({ inputTokens: 100_000, outputTokens: 10_000 });
      const summary = tracker.formatSummary('sonnet');
      expect(summary).toContain('$');
    });
  });
});
