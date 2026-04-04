import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TaskScheduler } from './task_scheduler.ts';

describe('TaskScheduler', () => {
  it('should run tasks in priority order', () => {
    const scheduler = new TaskScheduler();
    const order: string[] = [];
    scheduler.schedule(() => order.push('low'), { priority: 1 });
    scheduler.schedule(() => order.push('high'), { priority: 10 });
    scheduler.schedule(() => order.push('mid'), { priority: 5 });
    scheduler.flush();
    assert.deepEqual(order, ['high', 'mid', 'low']);
  });

  it('should respect dependencies', () => {
    const scheduler = new TaskScheduler();
    const order: string[] = [];
    const idA = scheduler.schedule(() => order.push('A'));
    scheduler.schedule(() => order.push('B'), { dependsOn: [idA] });
    scheduler.flush();
    assert.deepEqual(order, ['A', 'B']);
  });

  it('should report pending task count', () => {
    const scheduler = new TaskScheduler();
    scheduler.schedule(() => {});
    scheduler.schedule(() => {});
    assert.equal(scheduler.pendingCount(), 2);
  });

  it('should clear all pending tasks', () => {
    const scheduler = new TaskScheduler();
    scheduler.schedule(() => {});
    scheduler.clear();
    assert.equal(scheduler.pendingCount(), 0);
  });

  it('should handle empty flush gracefully', () => {
    const scheduler = new TaskScheduler();
    assert.doesNotThrow(() => scheduler.flush());
  });
});
