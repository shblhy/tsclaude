import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConcurrentTaskPool } from './concurrent_task_pool.ts';

describe('ConcurrentTaskPool', () => {
  it('runs all tasks and collects results', async () => {
    const pool = new ConcurrentTaskPool(2);
    const results = await pool.run([
      async () => 1,
      async () => 2,
      async () => 3,
    ]);
    assert.deepEqual(results, [1, 2, 3]);
  });

  it('respects concurrency limit', async () => {
    let concurrent = 0;
    let maxConcurrent = 0;
    const pool = new ConcurrentTaskPool(2);
    const tasks = Array.from({ length: 5 }, () => async () => {
      concurrent++;
      maxConcurrent = Math.max(maxConcurrent, concurrent);
      await new Promise(r => setTimeout(r, 10));
      concurrent--;
      return concurrent;
    });
    await pool.run(tasks);
    assert.ok(maxConcurrent <= 2, `Max concurrent was ${maxConcurrent}`);
  });

  it('empty task list returns empty results', async () => {
    const pool = new ConcurrentTaskPool(3);
    const results = await pool.run([]);
    assert.deepEqual(results, []);
  });

  it('throws for invalid concurrency', () => {
    assert.throws(() => new ConcurrentTaskPool(0));
    assert.throws(() => new ConcurrentTaskPool(-1));
  });

  it('propagates task errors', async () => {
    const pool = new ConcurrentTaskPool(2);
    const tasks = [
      async () => 1,
      async () => { throw new Error('task failed'); },
    ];
    await assert.rejects(() => pool.run(tasks), /task failed/);
  });

  it('preserves result order regardless of completion order', async () => {
    const pool = new ConcurrentTaskPool(3);
    const results = await pool.run([
      async () => { await new Promise(r => setTimeout(r, 30)); return 'slow'; },
      async () => { await new Promise(r => setTimeout(r, 10)); return 'fast'; },
      async () => 'instant',
    ]);
    assert.deepEqual(results, ['slow', 'fast', 'instant']);
  });
});
