import { describe, it } from 'node:test';
import assert from 'node:assert';
import { TaskExecutor } from './task_executor.js';
import { TaskManager } from './task_manager.js';

describe('TaskExecutor', () => {
  it('should execute task and update status', async () => {
    const manager = new TaskManager();
    const executor = new TaskExecutor(manager);

    const id = manager.create('shell', 'test');
    let executed = false;

    await executor.execute(id, async () => {
      executed = true;
      return 'done';
    });

    assert.strictEqual(executed, true);
    assert.strictEqual(manager.get(id)?.status, 'completed');
  });

  it('should handle task failure', async () => {
    const manager = new TaskManager();
    const executor = new TaskExecutor(manager);

    const id = manager.create('shell', 'test');

    try {
      await executor.execute(id, async () => {
        throw new Error('task failed');
      });
    } catch (e) {
      // Expected error
    }

    assert.strictEqual(manager.get(id)?.status, 'failed');
  });

  it('should support task cancellation', async () => {
    const manager = new TaskManager();
    const executor = new TaskExecutor(manager);

    const id = manager.create('shell', 'test');
    let started = false;

    const promise = executor.execute(id, async () => {
      started = true;
      await new Promise(r => setTimeout(r, 100));
      return 'done';
    });

    await new Promise(r => setTimeout(r, 10));
    executor.cancel(id);

    await promise;

    assert.strictEqual(started, true);
    assert.strictEqual(manager.get(id)?.status, 'killed');
  });
});
