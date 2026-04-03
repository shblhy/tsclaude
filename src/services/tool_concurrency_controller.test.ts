/**
 * TDD 测试：ToolConcurrencyController
 * 基于 isConcurrencySafe / isReadOnly 属性控制工具调度并发
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ToolConcurrencyController,
  type ToolDescriptor,
  type ScheduleDecision,
} from './tool_concurrency_controller.js';

describe('ToolConcurrencyController', () => {
  // ── canRunConcurrently ──────────────────────────────────────────────────────

  it('canRunConcurrently: two read-only tools can run together', () => {
    const ctrl = new ToolConcurrencyController();
    const toolA: ToolDescriptor = { name: 'Read', isConcurrencySafe: true, isReadOnly: true };
    const toolB: ToolDescriptor = { name: 'Glob', isConcurrencySafe: true, isReadOnly: true };
    assert.ok(ctrl.canRunConcurrently([toolA, toolB]));
  });

  it('canRunConcurrently: bash (not safe) cannot run with anything', () => {
    const ctrl = new ToolConcurrencyController();
    const bash: ToolDescriptor = { name: 'Bash', isConcurrencySafe: false, isReadOnly: false };
    const read: ToolDescriptor = { name: 'Read', isConcurrencySafe: true, isReadOnly: true };
    assert.ok(!ctrl.canRunConcurrently([bash, read]));
  });

  it('canRunConcurrently: single tool always ok', () => {
    const ctrl = new ToolConcurrencyController();
    const bash: ToolDescriptor = { name: 'Bash', isConcurrencySafe: false, isReadOnly: false };
    assert.ok(ctrl.canRunConcurrently([bash]));
  });

  it('canRunConcurrently: empty list returns true', () => {
    const ctrl = new ToolConcurrencyController();
    assert.ok(ctrl.canRunConcurrently([]));
  });

  // ── schedule ────────────────────────────────────────────────────────────────

  it('schedule: groups concurrent-safe tools into parallel batches', () => {
    const ctrl = new ToolConcurrencyController();
    const tools: ToolDescriptor[] = [
      { name: 'Read', isConcurrencySafe: true, isReadOnly: true },
      { name: 'Glob', isConcurrencySafe: true, isReadOnly: true },
      { name: 'Bash', isConcurrencySafe: false, isReadOnly: false },
      { name: 'Grep', isConcurrencySafe: true, isReadOnly: true },
    ];
    const batches = ctrl.schedule(tools);
    // Bash must be in its own batch
    const bashBatch = batches.find(b => b.tools.some(t => t.name === 'Bash'));
    assert.ok(bashBatch);
    assert.equal(bashBatch!.tools.length, 1);
    // Safe tools can be grouped
    const safeBatch = batches.find(b => b.tools.every(t => t.isConcurrencySafe));
    assert.ok(safeBatch);
    assert.ok(safeBatch!.tools.length > 1);
  });

  it('schedule: returns sequential batches for all unsafe tools', () => {
    const ctrl = new ToolConcurrencyController();
    const tools: ToolDescriptor[] = [
      { name: 'Bash', isConcurrencySafe: false, isReadOnly: false },
      { name: 'Write', isConcurrencySafe: false, isReadOnly: false },
    ];
    const batches = ctrl.schedule(tools);
    // Each unsafe tool must be in its own batch
    assert.equal(batches.length, 2);
    batches.forEach(b => assert.equal(b.tools.length, 1));
  });

  // ── isExclusiveTool ─────────────────────────────────────────────────────────

  it('isExclusiveTool: returns true for isConcurrencySafe=false', () => {
    const ctrl = new ToolConcurrencyController();
    assert.ok(ctrl.isExclusiveTool({ name: 'Bash', isConcurrencySafe: false, isReadOnly: false }));
  });

  it('isExclusiveTool: returns false for safe tool', () => {
    const ctrl = new ToolConcurrencyController();
    assert.ok(!ctrl.isExclusiveTool({ name: 'Read', isConcurrencySafe: true, isReadOnly: true }));
  });

  // ── maxParallelism ──────────────────────────────────────────────────────────

  it('maxParallelism: default is 10', () => {
    const ctrl = new ToolConcurrencyController();
    assert.equal(ctrl.maxParallelism, 10);
  });

  it('maxParallelism: custom value respected', () => {
    const ctrl = new ToolConcurrencyController({ maxParallelism: 4 });
    assert.equal(ctrl.maxParallelism, 4);
  });
});
