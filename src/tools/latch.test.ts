import { Latch } from './latch.js';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

async function runTests() {
  await test('should resolve immediately when count is 0', async () => {
    const latch = new Latch(0);
    await latch.wait();
  });

  await test('should wait until countDown is called', async () => {
    const latch = new Latch(1);
    let resolved = false;

    latch.wait().then(() => { resolved = true; });

    assert(!resolved, 'Should not be resolved yet');
    latch.countDown();

    await new Promise(resolve => setTimeout(resolve, 0));
    assert(resolved, 'Should be resolved');
  });

  await test('should wait for multiple countDowns', async () => {
    const latch = new Latch(3);
    let resolved = false;

    latch.wait().then(() => { resolved = true; });

    latch.countDown();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert(!resolved, 'Should not be resolved after 1 countdown');

    latch.countDown();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert(!resolved, 'Should not be resolved after 2 countdowns');

    latch.countDown();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert(resolved, 'Should be resolved after 3 countdowns');
  });

  await test('should return current count', () => {
    const latch = new Latch(5);
    assert(latch.getCount() === 5, 'Should be 5');

    latch.countDown();
    assert(latch.getCount() === 4, 'Should be 4');

    latch.countDown();
    assert(latch.getCount() === 3, 'Should be 3');
  });

  await test('should not go below zero', () => {
    const latch = new Latch(1);
    latch.countDown();
    latch.countDown();
    latch.countDown();

    assert(latch.getCount() === 0, 'Should be 0');
  });

  await test('should resolve multiple waiters', async () => {
    const latch = new Latch(1);
    let resolved1 = false;
    let resolved2 = false;

    latch.wait().then(() => { resolved1 = true; });
    latch.wait().then(() => { resolved2 = true; });

    latch.countDown();

    await new Promise(resolve => setTimeout(resolve, 0));
    assert(resolved1, 'First waiter should be resolved');
    assert(resolved2, 'Second waiter should be resolved');
  });

  console.log('✅ All tests passed');
}

runTests();
