/**
 * TDD 测试：LiveStreamCostAccumulator
 *
 * 对应 Claude Code 流式响应的实时成本累计机制：
 * 在 SSE 流过程中逐 delta 累加 token 数并实时计算成本，
 * 支持多模型定价、缓存折扣、流结束汇总。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LiveStreamCostAccumulator } from './live_stream_cost_accumulator.js';

describe('LiveStreamCostAccumulator', () => {
  // ── basic accumulation ────────────────────────────────────────────────────────

  it('starts with zero tokens and zero cost', () => {
    const acc = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    assert.equal(acc.inputTokens(), 0);
    assert.equal(acc.outputTokens(), 0);
    assert.equal(acc.totalCostUsd(), 0);
  });

  it('accumulates input tokens from usage events', () => {
    const acc = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    acc.recordUsage({ inputTokens: 100, outputTokens: 0 });
    acc.recordUsage({ inputTokens: 50, outputTokens: 0 });
    assert.equal(acc.inputTokens(), 150);
  });

  it('accumulates output tokens from usage events', () => {
    const acc = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    acc.recordUsage({ inputTokens: 0, outputTokens: 200 });
    assert.equal(acc.outputTokens(), 200);
  });

  // ── cost calculation ──────────────────────────────────────────────────────────

  it('calculates positive cost for non-zero tokens', () => {
    const acc = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    acc.recordUsage({ inputTokens: 1000, outputTokens: 500 });
    assert.ok(acc.totalCostUsd() > 0);
  });

  it('output tokens cost more per token than input', () => {
    const acc1 = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    acc1.recordUsage({ inputTokens: 1000, outputTokens: 0 });

    const acc2 = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    acc2.recordUsage({ inputTokens: 0, outputTokens: 1000 });

    assert.ok(acc2.totalCostUsd() > acc1.totalCostUsd());
  });

  // ── cache discount ────────────────────────────────────────────────────────────

  it('cache read tokens reduce cost compared to normal input', () => {
    const accNormal = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    accNormal.recordUsage({ inputTokens: 1000, outputTokens: 0 });

    const accCached = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    accCached.recordUsage({ inputTokens: 0, outputTokens: 0, cacheReadTokens: 1000 });

    assert.ok(accCached.totalCostUsd() < accNormal.totalCostUsd());
  });

  // ── multiple models ───────────────────────────────────────────────────────────

  it('haiku is cheaper than sonnet for same token count', () => {
    const sonnet = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    sonnet.recordUsage({ inputTokens: 1000, outputTokens: 1000 });

    const haiku = new LiveStreamCostAccumulator({ model: 'claude-3-haiku' });
    haiku.recordUsage({ inputTokens: 1000, outputTokens: 1000 });

    assert.ok(haiku.totalCostUsd() < sonnet.totalCostUsd());
  });

  // ── snapshot ─────────────────────────────────────────────────────────────────

  it('snapshot returns current accumulated state', () => {
    const acc = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    acc.recordUsage({ inputTokens: 500, outputTokens: 300 });
    const snap = acc.snapshot();
    assert.equal(snap.inputTokens, 500);
    assert.equal(snap.outputTokens, 300);
    assert.ok(snap.totalCostUsd > 0);
    assert.ok(typeof snap.model === 'string');
  });

  // ── reset ────────────────────────────────────────────────────────────────────

  it('reset clears all accumulated data', () => {
    const acc = new LiveStreamCostAccumulator({ model: 'claude-3-5-sonnet' });
    acc.recordUsage({ inputTokens: 1000, outputTokens: 500 });
    acc.reset();
    assert.equal(acc.inputTokens(), 0);
    assert.equal(acc.outputTokens(), 0);
    assert.equal(acc.totalCostUsd(), 0);
  });
});
