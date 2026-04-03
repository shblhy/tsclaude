import { DelayQueue } from './delay_queue';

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
  await test('should delay items by specified time', async () => {
    const queue = new DelayQueue<string>();
    const start = Date.now();

    queue.offer('item', 50);

    const value = await queue.take();
    const elapsed = Date.now() - start;

    if (value !== 'item') throw new Error('value should be item');
    if (elapsed < 45) throw new Error('should wait at least 45ms');
  });

  await test('should return items in delay order', async () => {
    const queue = new DelayQueue<number>();

    queue.offer(1, 60);
    queue.offer(2, 20);
    queue.offer(3, 40);

    const v1 = await queue.take();
    const v2 = await queue.take();
    const v3 = await queue.take();

    if (v1 !== 2) throw new Error('v1 should be 2');
    if (v2 !== 3) throw new Error('v2 should be 3');
    if (v3 !== 1) throw new Error('v3 should be 1');
  });

  await test('should block when empty', async () => {
    const queue = new DelayQueue<string>();
    let value: string | undefined;

    const p = queue.take().then(v => { value = v; });

    await new Promise(r => setTimeout(r, 10));
    if (value !== undefined) throw new Error('should not have value');

    queue.offer('test', 20);
    await p;
    if (value !== 'test') throw new Error('value should be test');
  });

  await test('should report size', () => {
    const queue = new DelayQueue<number>();

    if (queue.size() !== 0) throw new Error('size should be 0');

    queue.offer(1, 10);
    if (queue.size() !== 1) throw new Error('size should be 1');

    queue.offer(2, 20);
    if (queue.size() !== 2) throw new Error('size should be 2');
  });

  await test('should check if empty', () => {
    const queue = new DelayQueue<string>();

    if (!queue.isEmpty()) throw new Error('should be empty');

    queue.offer('a', 10);
    if (queue.isEmpty()) throw new Error('should not be empty');
  });

  await test('should handle zero delay', async () => {
    const queue = new DelayQueue<string>();

    queue.offer('instant', 0);

    const value = await queue.take();
    if (value !== 'instant') throw new Error('value should be instant');
  });

  await test('should handle multiple consumers', async () => {
    const queue = new DelayQueue<number>();
    const results: number[] = [];

    queue.offer(1, 10);
    queue.offer(2, 15);
    queue.offer(3, 20);

    const c1 = queue.take().then(v => results.push(v));
    const c2 = queue.take().then(v => results.push(v));
    const c3 = queue.take().then(v => results.push(v));

    await Promise.all([c1, c2, c3]);

    if (results.length !== 3) throw new Error('should have 3 results');
    if (results[0] !== 1) throw new Error('first should be 1');
    if (results[1] !== 2) throw new Error('second should be 2');
    if (results[2] !== 3) throw new Error('third should be 3');
  });

  console.log('✅ All tests passed');
}

main();
