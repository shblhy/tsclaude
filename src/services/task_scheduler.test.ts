import { describe, it } from 'node:test';
import assert from 'node:assert';
import { TaskScheduler } from './task_scheduler.js';

describe('TaskScheduler', () => {
  it('should schedule and execute task', async () => {
    const scheduler = new TaskScheduler();
    let executed = false;

    const id = await scheduler.schedule(async () => {
      executed = true;
      return 'done';
    });

    await scheduler.wait(id);
    assert.strictEqual(executed, true);
  });

  it('should respect concurrency limit', async () => {
    const scheduler = new TaskScheduler({ concurrency: 2 });
    let running = 0;
    let maxRunning = 0;

    const task = async () => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await new Promise(r => setTimeout(r, 50));
      running--;
    };

    const ids = await Promise.all([
      scheduler.schedule(task),
      scheduler.schedule(task),
      scheduler.schedule(task),
      scheduler.schedule(task),
    ]);

    await Promise.all(ids.map(id => scheduler.wait(id)));
    assert.strictEqual(maxRunning, 2);
  });

  it('should support task priority', async () => {
    const scheduler = new TaskScheduler({ concurrency: 1 });
    const results: number[] = [];

    scheduler.schedule(async () => { results.push(1); }, { priority: 1 });
    scheduler.schedule(async () => { results.push(2); }, { priority: 3 });
    scheduler.schedule(async () => { results.push(3); }, { priority: 2 });

    await scheduler.drain();
    assert.deepStrictEqual(results, [1, 2, 3]);
  });

  it('should remove task result after wait', async () => {
    const scheduler = new TaskScheduler();

    const id = await scheduler.schedule(async () => 'done');
    await scheduler.wait(id);

    const result = await scheduler.wait(id);
    assert.strictEqual(result, undefined);
  });
});
