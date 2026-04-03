import { test } from 'node:test';
import assert from 'node:assert';
import { WorkerPool } from './worker_pool.js';

(async () => {
  await test('应该执行任务并返回结果', async () => {
    const pool = new WorkerPool<number, number>(2);
    const result = await pool.execute((x) => x * 2, 5);
    assert.strictEqual(result, 10);
    pool.terminate();
  });

  await test('应该处理多个并发任务', async () => {
    const pool = new WorkerPool<number, number>(2);
    const results = await Promise.all([
      pool.execute((x) => x + 1, 1),
      pool.execute((x) => x + 2, 2),
      pool.execute((x) => x + 3, 3),
    ]);
    assert.deepStrictEqual(results, [2, 4, 6]);
    pool.terminate();
  });

  await test('应该在池满时排队任务', async () => {
    const pool = new WorkerPool<number, number>(1);
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    const task1 = pool.execute(async (x) => {
      await delay(50);
      return x * 2;
    }, 5);

    const task2 = pool.execute((x) => x * 3, 10);

    const results = await Promise.all([task1, task2]);
    assert.deepStrictEqual(results, [10, 30]);
    pool.terminate();
  });

  await test('应该终止所有 workers', async () => {
    const pool = new WorkerPool<number, number>(2);
    await pool.execute((x) => x * 2, 5);
    pool.terminate();
    assert.strictEqual(pool.size(), 0);
  });

  console.log('✅ All tests passed');
})();
