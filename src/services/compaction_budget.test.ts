import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompactionBudgetManager } from './compaction_budget.ts';

describe('CompactionBudgetManager', () => {
  it('starts with no compaction needed', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000 });
    const result = mgr.evaluate();
    assert.equal(result.shouldCompact, false);
  });

  it('triggers compaction above threshold', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000, threshold: 0.8 });
    mgr.update(85000);
    const result = mgr.evaluate();
    assert.equal(result.shouldCompact, true);
    assert.ok(result.reason && result.reason.length > 0);
  });

  it('does not trigger below threshold', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000, threshold: 0.8 });
    mgr.update(70000);
    assert.equal(mgr.evaluate().shouldCompact, false);
  });

  it('forceCompact triggers next evaluate', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000 });
    mgr.update(10000);
    mgr.forceCompact();
    assert.equal(mgr.evaluate().shouldCompact, true);
  });

  it('forceCompact cleared after recordCompaction', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000 });
    mgr.forceCompact();
    mgr.recordCompaction(5000);
    assert.equal(mgr.evaluate().shouldCompact, false);
  });

  it('recordCompaction resets usedTokens', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000 });
    mgr.update(90000);
    mgr.recordCompaction(10000);
    const snap = mgr.getSnapshot();
    assert.equal(snap.usedTokens, 10000);
  });

  it('reset clears all state', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000 });
    mgr.update(90000);
    mgr.forceCompact();
    mgr.reset();
    const snap = mgr.getSnapshot();
    assert.equal(snap.usedTokens, 0);
    assert.equal(mgr.evaluate().shouldCompact, false);
  });

  it('getSnapshot returns usageRatio', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000 });
    mgr.update(50000);
    const snap = mgr.getSnapshot();
    assert.equal(snap.usageRatio, 0.5);
    assert.equal(snap.maxTokens, 100000);
  });

  it('estimatedTurnsLeft computed after multiple updates', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 100000 });
    mgr.update(1000);
    mgr.update(2000);
    mgr.update(3000);
    const snap = mgr.getSnapshot();
    // remaining = 97000, avg delta = 1000, estimated = 97
    assert.ok(snap.estimatedTurnsLeft !== undefined);
    assert.ok(snap.estimatedTurnsLeft! > 0);
  });

  it('uses default threshold of 0.8', () => {
    const mgr = new CompactionBudgetManager({ maxTokens: 10000 });
    mgr.update(8000);
    assert.equal(mgr.evaluate().shouldCompact, true);
    const mgr2 = new CompactionBudgetManager({ maxTokens: 10000 });
    mgr2.update(7999);
    assert.equal(mgr2.evaluate().shouldCompact, false);
  });
});
