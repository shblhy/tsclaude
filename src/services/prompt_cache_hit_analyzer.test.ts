/**
 * TDD 测试：PromptCacheHitAnalyzer
 *
 * 对应 Claude Code 的 promptCacheBreakDetection.ts
 * 分析 API 响应中的 cache_creation_input_tokens / cache_read_input_tokens
 * 计算缓存命中率和节省的成本
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PromptCacheHitAnalyzer, type CacheUsageEntry } from './prompt_cache_hit_analyzer.js';

describe('PromptCacheHitAnalyzer', () => {
  // ── record ───────────────────────────────────────────────────────────────────

  it('records a cache usage entry', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 800, cacheCreationTokens: 200 });
    assert.equal(analyzer.totalRequests(), 1);
  });

  it('tracks total input tokens', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 800, cacheCreationTokens: 200 });
    analyzer.record({ inputTokens: 500, cacheReadTokens: 400, cacheCreationTokens: 0 });
    assert.equal(analyzer.totalInputTokens(), 1500);
  });

  it('tracks total cache read tokens', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 800, cacheCreationTokens: 200 });
    analyzer.record({ inputTokens: 500, cacheReadTokens: 0, cacheCreationTokens: 500 });
    assert.equal(analyzer.totalCacheReadTokens(), 800);
  });

  // ── hitRate ──────────────────────────────────────────────────────────────────

  it('hitRate is 0 with no requests', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    assert.equal(analyzer.hitRate(), 0);
  });

  it('hitRate is 1 when all tokens served from cache', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 1000, cacheCreationTokens: 0 });
    assert.equal(analyzer.hitRate(), 1);
  });

  it('hitRate is correct for partial cache hit', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 500, cacheCreationTokens: 500 });
    assert.equal(analyzer.hitRate(), 0.5);
  });

  it('hitRate averages across multiple requests', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 1000, cacheCreationTokens: 0 }); // 100%
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 0, cacheCreationTokens: 1000 }); // 0%
    assert.equal(analyzer.hitRate(), 0.5);
  });

  // ── estimateSavedCost ────────────────────────────────────────────────────────

  it('estimateSavedCost is 0 with no cache reads', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 0, cacheCreationTokens: 1000 });
    // cache read is cheaper than regular input
    const saved = analyzer.estimateSavedCost({ inputPricePerMillion: 3.0, cacheReadPricePerMillion: 0.3 });
    assert.equal(saved, 0);
  });

  it('estimateSavedCost reflects discount on cache reads', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 1000, cacheCreationTokens: 0 });
    // 1000 tokens * (3.0 - 0.3) / 1_000_000 = 0.0027
    const saved = analyzer.estimateSavedCost({ inputPricePerMillion: 3.0, cacheReadPricePerMillion: 0.3 });
    assert.ok(Math.abs(saved - 0.0027) < 0.000001);
  });

  // ── reset ────────────────────────────────────────────────────────────────────

  it('reset clears all state', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 500, cacheReadTokens: 500, cacheCreationTokens: 0 });
    analyzer.reset();
    assert.equal(analyzer.totalRequests(), 0);
    assert.equal(analyzer.hitRate(), 0);
  });

  // ── cacheBreakDetected ───────────────────────────────────────────────────────

  it('cacheBreakDetected is false when cache reads consistently present', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 800, cacheCreationTokens: 200 });
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 900, cacheCreationTokens: 100 });
    assert.equal(analyzer.cacheBreakDetected(), false);
  });

  it('cacheBreakDetected is true when cache read drops to zero after having been nonzero', () => {
    const analyzer = new PromptCacheHitAnalyzer();
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 800, cacheCreationTokens: 200 });
    analyzer.record({ inputTokens: 1000, cacheReadTokens: 0, cacheCreationTokens: 1000 });
    assert.equal(analyzer.cacheBreakDetected(), true);
  });
});
