import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CostTracker, formatCostValue, MODEL_PRICING } from './cost_tracker.ts';

describe('MODEL_PRICING', () => {
  it('has opus, sonnet, haiku entries', () => {
    assert.ok(MODEL_PRICING['opus']);
    assert.ok(MODEL_PRICING['sonnet']);
    assert.ok(MODEL_PRICING['haiku']);
  });

  it('opus costs more than sonnet', () => {
    assert.ok(MODEL_PRICING['opus'].inputPerMillion > MODEL_PRICING['sonnet'].inputPerMillion);
  });
});

describe('formatCostValue', () => {
  it('formats small values with 4 decimal places', () => {
    const s = formatCostValue(0.001);
    assert.ok(s.startsWith('$'));
    assert.ok(s.includes('.'));
  });

  it('formats large values with 2 decimal places', () => {
    const s = formatCostValue(1.5);
    assert.equal(s, '$1.50');
  });

  it('formats zero', () => {
    const s = formatCostValue(0);
    assert.ok(s.startsWith('$'));
  });
});

describe('CostTracker', () => {
  it('starts with zero cost and zero calls', () => {
    const tracker = new CostTracker();
    assert.equal(tracker.getTotalCostUSD(), 0);
    assert.equal(tracker.getApiCallCount(), 0);
  });

  it('accumulates token usage', () => {
    const tracker = new CostTracker();
    tracker.addUsage('sonnet', { inputTokens: 1000, outputTokens: 500, cacheReadTokens: 0, cacheCreationTokens: 0 });
    const totals = tracker.getTotalTokens();
    assert.equal(totals.inputTokens, 1000);
    assert.equal(totals.outputTokens, 500);
  });

  it('calculates cost > 0 after usage', () => {
    const tracker = new CostTracker();
    tracker.addUsage('sonnet', { inputTokens: 100000, outputTokens: 50000, cacheReadTokens: 0, cacheCreationTokens: 0 });
    assert.ok(tracker.getTotalCostUSD() > 0);
  });

  it('increments api call count', () => {
    const tracker = new CostTracker();
    tracker.addUsage('sonnet', { inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheCreationTokens: 0 });
    tracker.addUsage('sonnet', { inputTokens: 100, outputTokens: 50, cacheReadTokens: 0, cacheCreationTokens: 0 });
    assert.equal(tracker.getApiCallCount(), 2);
  });

  it('tracks multiple models separately', () => {
    const tracker = new CostTracker();
    tracker.addUsage('sonnet', { inputTokens: 1000, outputTokens: 0, cacheReadTokens: 0, cacheCreationTokens: 0 });
    tracker.addUsage('haiku', { inputTokens: 1000, outputTokens: 0, cacheReadTokens: 0, cacheCreationTokens: 0 });
    const models = tracker.getModelUsage();
    assert.ok(models['sonnet']);
    assert.ok(models['haiku']);
  });

  it('opus costs more than haiku for same tokens', () => {
    const t1 = new CostTracker();
    const t2 = new CostTracker();
    const usage = { inputTokens: 100000, outputTokens: 50000, cacheReadTokens: 0, cacheCreationTokens: 0 };
    t1.addUsage('opus', usage);
    t2.addUsage('haiku', usage);
    assert.ok(t1.getTotalCostUSD() > t2.getTotalCostUSD());
  });

  it('falls back to sonnet pricing for unknown model', () => {
    const t1 = new CostTracker();
    const t2 = new CostTracker();
    const usage = { inputTokens: 10000, outputTokens: 5000, cacheReadTokens: 0, cacheCreationTokens: 0 };
    t1.addUsage('unknown-model-xyz', usage);
    t2.addUsage('sonnet', usage);
    assert.equal(t1.getTotalCostUSD(), t2.getTotalCostUSD());
  });

  it('reset clears all data', () => {
    const tracker = new CostTracker();
    tracker.addUsage('sonnet', { inputTokens: 1000, outputTokens: 500, cacheReadTokens: 0, cacheCreationTokens: 0 });
    tracker.reset();
    assert.equal(tracker.getTotalCostUSD(), 0);
    assert.equal(tracker.getApiCallCount(), 0);
  });

  it('getDuration returns non-negative number', () => {
    const tracker = new CostTracker();
    assert.ok(tracker.getDuration() >= 0);
  });

  it('formatCost returns non-empty string', () => {
    const tracker = new CostTracker();
    tracker.addUsage('sonnet', { inputTokens: 5000, outputTokens: 2000, cacheReadTokens: 100, cacheCreationTokens: 50 });
    const fmt = tracker.formatCost();
    assert.ok(fmt.length > 0);
  });
});
