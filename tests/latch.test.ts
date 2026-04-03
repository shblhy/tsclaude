import { Latch } from '../src/infra/latch';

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
  await test('should initialize with count', () => {
    const latch = new Latch(3);
    if (latch.getCount() !== 3) throw new Error('count should be 3');
  });

  await test('should count down', () => {
    const latch = new Latch(2);
    latch.countDown();
    if (latch.getCount() !== 1) throw new Error('count should be 1');
    latch.countDown();
    if (latch.getCount() !== 0) throw new Error('count should be 0');
  });

  await test('should not go below zero', () => {
    const latch = new Latch(1);
    latch.countDown();
    latch.countDown();
    if (latch.getCount() !== 0) throw new Error('count should stay at 0');
  });

  await test('should resolve wait when count reaches zero', async () => {
    const latch = new Latch(2);
    let resolved = false;

    latch.wait().then(() => { resolved = true; });

    latch.countDown();
    await new Promise(r => setTimeout(r, 10));
    if (resolved) throw new Error('should not resolve yet');

    latch.countDown();
    await new Promise(r => setTimeout(r, 10));
    if (!resolved) throw new Error('should resolve now');
  });

  await test('should resolve immediately if already zero', async () => {
    const latch = new Latch(0);
    let resolved = false;
    await latch.wait().then(() => { resolved = true; });
    if (!resolved) throw new Error('should resolve immediately');
  });

  await test('should resolve multiple waiters', async () => {
    const latch = new Latch(1);
    let count = 0;

    latch.wait().then(() => count++);
    latch.wait().then(() => count++);
    latch.wait().then(() => count++);

    latch.countDown();
    await new Promise(r => setTimeout(r, 10));
    if (count !== 3) throw new Error('all waiters should resolve');
  });

  console.log('✅ All tests passed');
}

main();
