import { describe, it, expect, beforeEach } from 'vitest';
import { AutoCompactThreshold } from './auto_compact_threshold.js';

describe('AutoCompactThreshold', () => {
  let threshold: AutoCompactThreshold;

  beforeEach(() => {
    threshold = new AutoCompactThreshold();
  });

  it('should not trigger at low usage', () => {
    expect(threshold.shouldCompact(10000, 200000)).toBe(false);
  });

  it('should trigger when usage exceeds 80% of context window', () => {
    expect(threshold.shouldCompact(165000, 200000)).toBe(true);
  });

  it('should trigger exactly at 80% boundary', () => {
    expect(threshold.shouldCompact(160000, 200000)).toBe(true);
  });

  it('should not trigger just below 80% boundary', () => {
    expect(threshold.shouldCompact(159999, 200000)).toBe(false);
  });

  it('should allow custom threshold percentage', () => {
    const t = new AutoCompactThreshold({ thresholdPercent: 0.9 });
    expect(t.shouldCompact(180001, 200000)).toBe(true);
    expect(t.shouldCompact(179999, 200000)).toBe(false);
  });

  it('should compute remaining tokens', () => {
    expect(threshold.remainingTokens(50000, 200000)).toBe(150000);
  });

  it('should compute usage percentage', () => {
    expect(threshold.usagePercent(100000, 200000)).toBe(0.5);
  });

  it('should compute tokens until compaction', () => {
    // default 80%, window=200k, used=100k, threshold=160k → 60k until trigger
    expect(threshold.tokensUntilCompaction(100000, 200000)).toBe(60000);
  });

  it('should return 0 tokens until compaction when already above threshold', () => {
    expect(threshold.tokensUntilCompaction(180000, 200000)).toBe(0);
  });

  it('should handle 0 context window gracefully', () => {
    expect(threshold.shouldCompact(0, 0)).toBe(false);
    expect(threshold.usagePercent(0, 0)).toBe(0);
  });
});
