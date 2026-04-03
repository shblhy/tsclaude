/**
 * TDD: TokenBudgetAllocator
 *
 * 对应 Claude Code 的 Token 预算分配逻辑
 * 管理上下文窗口中不同部分的 token 预算分配
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBudgetAllocator } from './token_budget_allocator.js';

describe('TokenBudgetAllocator', () => {
  it('creates allocator with total budget', () => {
    const a = new TokenBudgetAllocator(100000);
    assert.equal(a.totalBudget, 100000);
  });

  it('remainingBudget starts as totalBudget', () => {
    const a = new TokenBudgetAllocator(100000);
    assert.equal(a.remainingBudget, 100000);
  });

  it('allocate reduces remaining budget', () => {
    const a = new TokenBudgetAllocator(100000);
    a.allocate('system', 5000);
    assert.equal(a.remainingBudget, 95000);
  });

  it('allocate returns allocated amount', () => {
    const a = new TokenBudgetAllocator(100000);
    const allocated = a.allocate('history', 20000);
    assert.equal(allocated, 20000);
  });

  it('allocate clamps to remaining budget', () => {
    const a = new TokenBudgetAllocator(1000);
    const allocated = a.allocate('history', 5000);
    assert.equal(allocated, 1000);
    assert.equal(a.remainingBudget, 0);
  });

  it('getAllocation returns amount for named slot', () => {
    const a = new TokenBudgetAllocator(100000);
    a.allocate('tools', 3000);
    assert.equal(a.getAllocation('tools'), 3000);
  });

  it('getAllocation returns 0 for unknown slot', () => {
    const a = new TokenBudgetAllocator(100000);
    assert.equal(a.getAllocation('unknown'), 0);
  });

  it('allocatedTotal sums all allocations', () => {
    const a = new TokenBudgetAllocator(100000);
    a.allocate('system', 5000);
    a.allocate('tools', 3000);
    a.allocate('history', 20000);
    assert.equal(a.allocatedTotal, 28000);
  });

  it('usagePercent reflects current allocation', () => {
    const a = new TokenBudgetAllocator(100000);
    a.allocate('history', 50000);
    assert.equal(a.usagePercent, 50);
  });

  it('isExhausted returns true when remaining is zero', () => {
    const a = new TokenBudgetAllocator(1000);
    a.allocate('all', 1000);
    assert.equal(a.isExhausted, true);
  });

  it('isExhausted returns false when budget remains', () => {
    const a = new TokenBudgetAllocator(1000);
    a.allocate('some', 500);
    assert.equal(a.isExhausted, false);
  });

  it('release frees budget back to remaining', () => {
    const a = new TokenBudgetAllocator(100000);
    a.allocate('temp', 10000);
    a.release('temp');
    assert.equal(a.remainingBudget, 100000);
    assert.equal(a.getAllocation('temp'), 0);
  });

  it('slots returns all allocated slot names', () => {
    const a = new TokenBudgetAllocator(100000);
    a.allocate('system', 1000);
    a.allocate('tools', 2000);
    const slots = a.slots;
    assert.ok(slots.includes('system'));
    assert.ok(slots.includes('tools'));
    assert.equal(slots.length, 2);
  });

  it('reset clears all allocations', () => {
    const a = new TokenBudgetAllocator(100000);
    a.allocate('system', 5000);
    a.allocate('history', 10000);
    a.reset();
    assert.equal(a.allocatedTotal, 0);
    assert.equal(a.remainingBudget, 100000);
    assert.equal(a.slots.length, 0);
  });

  it('canAllocate returns true when enough budget remains', () => {
    const a = new TokenBudgetAllocator(10000);
    assert.equal(a.canAllocate(5000), true);
    assert.equal(a.canAllocate(10001), false);
  });
});
