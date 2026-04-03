import { ForkJoinPool } from './fork_join_pool';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    throw e;
  }
}

async function main() {
  await test('should execute task', async () => {
    const pool = new ForkJoinPool(2);

    const result = await pool.submit(async () => {
      return 42;
    });

    if (result !== 42) throw new Error('result should be 42');
  });

  await test('should execute multiple tasks in parallel', async () => {
    const pool = new ForkJoinPool(3);
    const results: number[] = [];

    const tasks = [
      pool.submit(async () => { results.push(1); return 1; }),
      pool.submit(async () => { results.push(2); return 2; }),
      pool.submit(async () => { results.push(3); return 3; })
    ];

    await Promise.all(tasks);

    if (results.length !== 3) throw new Error('should have 3 results');
  });

  await test('should limit concurrency', async () => {
    const pool = new ForkJoinPool(2);
    let active = 0;
    let maxActive = 0;

    const task = async () => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise(r => setTimeout(r, 20));
      active--;
    };

    await Promise.all([
      pool.submit(task),
      pool.submit(task),
      pool.submit(task),
      pool.submit(task)
    ]);

    if (maxActive > 2) throw new Error('should not exceed 2 concurrent tasks');
  });

  await test('should handle task errors', async () => {
    const pool = new ForkJoinPool(2);
    let caught = false;

    try {
      await pool.submit(async () => {
        throw new Error('task error');
      });
    } catch (err) {
      caught = true;
      if (!(err instanceof Error)) throw new Error('should be Error');
      if (err.message !== 'task error') throw new Error('wrong error message');
    }

    if (!caught) throw new Error('should catch error');
  });

  await test('should continue after error', async () => {
    const pool = new ForkJoinPool(2);

    try {
      await pool.submit(async () => {
        throw new Error('error');
      });
    } catch {}

    const result = await pool.submit(async () => {
      return 'ok';
    });

    if (result !== 'ok') throw new Error('result should be ok');
  });

  await test('should report pool size', () => {
    const pool = new ForkJoinPool(5);
    if (pool.getPoolSize() !== 5) throw new Error('pool size should be 5');
  });

  await test('should handle recursive tasks', async () => {
    const pool = new ForkJoinPool(4);

    const fibonacci = async (n: number): Promise<number> => {
      if (n <= 1) return n;

      const [a, b] = await Promise.all([
        pool.submit(() => fibonacci(n - 1)),
        pool.submit(() => fibonacci(n - 2))
      ]);

      return a + b;
    };

    const result = await fibonacci(6);
    if (result !== 8) throw new Error('fib(6) should be 8');
  });

  console.log('✅ All tests passed');
}

main();
