import { SynchronousQueue } from './synchronous_queue';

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
  await test('should transfer item from producer to consumer', async () => {
    const queue = new SynchronousQueue<number>();

    const producer = queue.put(42);
    const consumer = queue.take();

    const [, value] = await Promise.all([producer, consumer]);

    if (value !== 42) throw new Error('value should be 42');
  });

  await test('should block producer until consumer arrives', async () => {
    const queue = new SynchronousQueue<string>();
    let produced = false;

    const producer = queue.put('test').then(() => { produced = true; });

    await new Promise(r => setTimeout(r, 10));
    if (produced) throw new Error('should not be produced yet');

    const value = await queue.take();
    await producer;

    if (value !== 'test') throw new Error('value should be test');
    if (!produced) throw new Error('should be produced');
  });

  await test('should block consumer until producer arrives', async () => {
    const queue = new SynchronousQueue<number>();
    let consumed = false;

    const consumer = queue.take().then(v => { consumed = true; return v; });

    await new Promise(r => setTimeout(r, 10));
    if (consumed) throw new Error('should not be consumed yet');

    await queue.put(123);
    const value = await consumer;

    if (value !== 123) throw new Error('value should be 123');
    if (!consumed) throw new Error('should be consumed');
  });

  await test('should handle multiple transfers', async () => {
    const queue = new SynchronousQueue<number>();

    const t1 = Promise.all([queue.put(1), queue.take()]);
    const [, v1] = await t1;
    if (v1 !== 1) throw new Error('v1 should be 1');

    const t2 = Promise.all([queue.put(2), queue.take()]);
    const [, v2] = await t2;
    if (v2 !== 2) throw new Error('v2 should be 2');
  });

  await test('should always be empty', () => {
    const queue = new SynchronousQueue<string>();
    if (!queue.isEmpty()) throw new Error('should be empty');
  });

  await test('should always have size 0', () => {
    const queue = new SynchronousQueue<number>();
    if (queue.size() !== 0) throw new Error('size should be 0');
  });

  await test('should match first producer with first consumer', async () => {
    const queue = new SynchronousQueue<string>();

    const p1 = queue.put('A');
    const p2 = queue.put('B');

    await new Promise(r => setTimeout(r, 10));

    const v1 = await queue.take();
    const v2 = await queue.take();

    await Promise.all([p1, p2]);

    if (v1 !== 'A') throw new Error('v1 should be A');
    if (v2 !== 'B') throw new Error('v2 should be B');
  });

  await test('should match first consumer with first producer', async () => {
    const queue = new SynchronousQueue<number>();

    const c1 = queue.take();
    const c2 = queue.take();

    await new Promise(r => setTimeout(r, 10));

    await queue.put(10);
    await queue.put(20);

    const [v1, v2] = await Promise.all([c1, c2]);

    if (v1 !== 10) throw new Error('v1 should be 10');
    if (v2 !== 20) throw new Error('v2 should be 20');
  });

  console.log('✅ All tests passed');
}

main();
