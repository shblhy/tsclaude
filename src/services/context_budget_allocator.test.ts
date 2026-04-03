/**
 * TDD 测试：ContextBudgetAllocator
 * 为系统提示/历史/工具预分配 token 预算
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ContextBudgetAllocator,
  type BudgetConfig,
  type AllocationResult,
} from './context_budget_allocator.js';

describe('ContextBudgetAllocator', () => {
  // ── allocate: basic ─────────────────────────────────────────────────────────

  it('allocate: sums to total window', () => {
    const alloc = new ContextBudgetAllocator({ maxTokens: 100_000 });
    const result = alloc.allocate({ systemTokens: 5000, toolSchemaTokens: 3000 });
    assert.equal(
      result.systemBudget + result.toolBudget + result.historyBudget + result.reservedBudget,
      100_000
    );
  });

  it('allocate: history gets largest share', () => {
    const alloc = new ContextBudgetAllocator({ maxTokens: 100_000 });
    const result = alloc.allocate({ systemTokens: 5000, toolSchemaTokens: 3000 });
    assert.ok(result.historyBudget > result.systemBudget);
    assert.ok(result.historyBudget > result.toolBudget);
  });

  it('allocate: systemBudget >= actual systemTokens', () => {
    const alloc = new ContextBudgetAllocator({ maxTokens: 100_000 });
    const result = alloc.allocate({ systemTokens: 5000, toolSchemaTokens: 3000 });
    assert.ok(result.systemBudget >= 5000);
  });

  it('allocate: toolBudget >= actual toolSchemaTokens', () => {
    const alloc = new ContextBudgetAllocator({ maxTokens: 100_000 });
    const result = alloc.allocate({ systemTokens: 5000, toolSchemaTokens: 3000 });
    assert.ok(result.toolBudget >= 3000);
  });

  it('allocate: respects custom ratios', () => {
    const alloc = new ContextBudgetAllocator({
      maxTokens: 10_000,
      historyRatio: 0.5,
      toolRatio: 0.1,
      systemRatio: 0.2,
      reservedRatio: 0.2,
    });
    const result = alloc.allocate({ systemTokens: 100, toolSchemaTokens: 100 });
    assert.equal(result.historyBudget, 5000);
    assert.equal(result.toolBudget, 1000);
    assert.equal(result.systemBudget, 2000);
    assert.equal(result.reservedBudget, 2000);
  });

  it('allocate: throws when ratios do not sum to 1', () => {
    assert.throws(() => {
      new ContextBudgetAllocator({
        maxTokens: 10_000,
        historyRatio: 0.5,
        toolRatio: 0.1,
        systemRatio: 0.1,
        reservedRatio: 0.1, // sum = 0.8, not 1.0
      });
    });
  });

  // ── isOverBudget ────────────────────────────────────────────────────────────

  it('isOverBudget: false when usage is within allocated', () => {
    const alloc = new ContextBudgetAllocator({ maxTokens: 100_000 });
    const result = alloc.allocate({ systemTokens: 5000, toolSchemaTokens: 3000 });
    assert.ok(!alloc.isOverBudget(result, { historyUsed: 1000 }));
  });

  it('isOverBudget: true when historyUsed exceeds historyBudget', () => {
    const alloc = new ContextBudgetAllocator({ maxTokens: 10_000 });
    const result = alloc.allocate({ systemTokens: 1000, toolSchemaTokens: 500 });
    assert.ok(alloc.isOverBudget(result, { historyUsed: result.historyBudget + 1 }));
  });

  // ── remainingHistory ────────────────────────────────────────────────────────

  it('remainingHistory: returns correct remaining tokens', () => {
    const alloc = new ContextBudgetAllocator({ maxTokens: 10_000 });
    const result = alloc.allocate({ systemTokens: 1000, toolSchemaTokens: 500 });
    const remaining = alloc.remainingHistory(result, 1000);
    assert.equal(remaining, result.historyBudget - 1000);
  });
});
