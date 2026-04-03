import { BoundedQueue } from './bounded_queue';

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
  await test('should enqueue and dequeue', async () => {
    const queue = new BoundedQueue<number>(3);

    await queue.enqueue(1);
    await queue.enqueue(2);

    const v1 = await queue.dequeue();
    const v2 = await queue.dequeue();

    if (v1 !== 1) throw new Error('v1 should be 1');
    if (v2 !== 2) throw new Error('v2 should be 2');
  });

  await test('should block when full', async () => {
    const queue = new BoundedQueue<number>(2);
    let blocked = true;

    await queue.enqueue(1);
    await queue.enqueue(2);

    const p = queue.enqueue(3).then(() => { blocked = false; });

    await new Promise(r => setTimeout(r, 10));
    if (!blocked) throw new Error('should be blocked');

    await queue.dequeue();
    await p;
    if (blocked) throw new Error('should not be blocked');
  });

  await test('should block when empty', async () => {
    const queue = new BoundedQueue<number>(3);
    let value: number | undefined;

    const p = queue.dequeue().then(v => { value = v; });

    await new Promise(r => setTimeout(r, 10));
    if (value !== undefined) throw new Error('should not have value');

    await queue.enqueue(42);
    await p;
    if (value !== 42) throw new Error('value should be 42');
  });

  await test('should report size', async () => {
    const queue = new BoundedQueue<string>(5);

    if (queue.size() !== 0) throw new Error('size should be 0');

    await queue.enqueue('a');
    if (queue.size() !== 1) throw new Error('size should be 1');

    await queue.enqueue('b');
    if (queue.size() !== 2) throw new Error('size should be 2');

    await queue.dequeue();
    if (queue.size() !== 1) throw new Error('size should be 1');
  });

  await test('should report capacity', () => {
    const queue = new BoundedQueue<number>(10);
    if (queue.capacity() !== 10) throw new Error('capacity should be 10');
  });

  await test('should check if empty', async () => {
    const queue = new BoundedQueue<number>(3);

    if (!queue.isEmpty()) throw new Error('should be empty');

    await queue.enqueue(1);
    if (queue.isEmpty()) throw new Error('should not be empty');

    await queue.dequeue();
    if (!queue.isEmpty()) throw new Error('should be empty');
  });

  await test('should check if full', async () => {
    const queue = new BoundedQueue<number>(2);

    if (queue.isFull()) throw new Error('should not be full');

    await queue.enqueue(1);
    if (queue.isFull()) throw new Error('should not be full');

    await queue.enqueue(2);
    if (!queue.isFull()) throw new Error('should be full');

    await queue.dequeue();
    if (queue.isFull()) throw new Error('should not be full');
  });

  await test('should handle multiple producers and consumers', async () => {
    const queue = new BoundedQueue<number>(5);
    const results: number[] = [];

    const producer = async () => {
      for (let i = 0; i < 10; i++) {
        await queue.enqueue(i);
      }
    };

    const consumer = async () => {
      for (let i = 0; i < 10; i++) {
        const v = await queue.dequeue();
        results.push(v);
      }
    };

    await Promise.all([producer(), consumer()]);

    if (results.length !== 10) throw new Error('should have 10 results');
    for (let i = 0; i < 10; i++) {
      if (results[i] !== i) throw new Error(`results[${i}] should be ${i}`);
    }
  });

  console.log('✅ All tests passed');
}

main();
