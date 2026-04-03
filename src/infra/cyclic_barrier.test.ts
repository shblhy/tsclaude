import { CyclicBarrier } from './cyclic_barrier';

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
  await test('should wait for all parties', async () => {
    const barrier = new CyclicBarrier(3);
    const results: number[] = [];

    const p1 = barrier.await().then(() => results.push(1));
    const p2 = barrier.await().then(() => results.push(2));
    const p3 = barrier.await().then(() => results.push(3));

    await Promise.all([p1, p2, p3]);

    if (results.length !== 3) throw new Error('should have 3 results');
  });

  await test('should block until all arrive', async () => {
    const barrier = new CyclicBarrier(2);
    let completed = false;

    const p1 = barrier.await().then(() => { completed = true; });

    await new Promise(r => setTimeout(r, 10));
    if (completed) throw new Error('should not complete yet');

    await barrier.await();
    await p1;
    if (!completed) throw new Error('should be completed');
  });

  await test('should reset and reuse', async () => {
    const barrier = new CyclicBarrier(2);

    await Promise.all([barrier.await(), barrier.await()]);
    if (barrier.getNumberWaiting() !== 0) throw new Error('should be reset');

    await Promise.all([barrier.await(), barrier.await()]);
    if (barrier.getNumberWaiting() !== 0) throw new Error('should be reset again');
  });

  await test('should execute barrier action', async () => {
    let actionRun = false;
    const barrier = new CyclicBarrier(2, () => { actionRun = true; });

    await Promise.all([barrier.await(), barrier.await()]);

    if (!actionRun) throw new Error('action should run');
  });

  await test('should run action before releasing parties', async () => {
    const order: string[] = [];
    const barrier = new CyclicBarrier(2, () => { order.push('action'); });

    const p1 = barrier.await().then(() => order.push('party1'));
    const p2 = barrier.await().then(() => order.push('party2'));

    await Promise.all([p1, p2]);

    if (order[0] !== 'action') throw new Error('action should run first');
  });

  await test('should report parties count', () => {
    const barrier = new CyclicBarrier(5);
    if (barrier.getParties() !== 5) throw new Error('parties should be 5');
  });

  await test('should report waiting count', async () => {
    const barrier = new CyclicBarrier(3);

    if (barrier.getNumberWaiting() !== 0) throw new Error('waiting should be 0');

    const p1 = barrier.await();
    if (barrier.getNumberWaiting() !== 1) throw new Error('waiting should be 1');

    const p2 = barrier.await();
    if (barrier.getNumberWaiting() !== 2) throw new Error('waiting should be 2');

    await barrier.await();
    await Promise.all([p1, p2]);
    if (barrier.getNumberWaiting() !== 0) throw new Error('waiting should be 0');
  });

  await test('should reset manually', async () => {
    const barrier = new CyclicBarrier(3);

    barrier.await();
    barrier.await();
    if (barrier.getNumberWaiting() !== 2) throw new Error('waiting should be 2');

    barrier.reset();
    if (barrier.getNumberWaiting() !== 0) throw new Error('waiting should be 0');
  });

  await test('should handle multiple cycles', async () => {
    const barrier = new CyclicBarrier(2);
    let count = 0;

    for (let i = 0; i < 3; i++) {
      await Promise.all([
        barrier.await().then(() => count++),
        barrier.await().then(() => count++)
      ]);
    }

    if (count !== 6) throw new Error('count should be 6');
  });

  console.log('✅ All tests passed');
}

main();
