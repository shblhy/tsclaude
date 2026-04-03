import { ConditionVariable } from './condition_variable';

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
  await test('should wait and notify', async () => {
    const cv = new ConditionVariable();
    let value = 0;

    const waiter = cv.wait(() => value === 1);

    await new Promise(r => setTimeout(r, 10));

    value = 1;
    cv.notify();

    await waiter;
    if (value !== 1) throw new Error('value should be 1');
  });

  await test('should wait until condition is true', async () => {
    const cv = new ConditionVariable();
    let count = 0;

    const waiter = cv.wait(() => count >= 3);

    count = 1;
    cv.notify();
    await new Promise(r => setTimeout(r, 10));

    count = 2;
    cv.notify();
    await new Promise(r => setTimeout(r, 10));

    count = 3;
    cv.notify();

    await waiter;
    if (count !== 3) throw new Error('count should be 3');
  });

  await test('should notify all waiters', async () => {
    const cv = new ConditionVariable();
    let ready = false;
    const results: number[] = [];

    const w1 = cv.wait(() => ready).then(() => results.push(1));
    const w2 = cv.wait(() => ready).then(() => results.push(2));
    const w3 = cv.wait(() => ready).then(() => results.push(3));

    await new Promise(r => setTimeout(r, 10));
    if (results.length !== 0) throw new Error('no results yet');

    ready = true;
    cv.notifyAll();

    await Promise.all([w1, w2, w3]);
    if (results.length !== 3) throw new Error('should have 3 results');
  });

  await test('should return immediately if condition already true', async () => {
    const cv = new ConditionVariable();
    let value = true;

    await cv.wait(() => value);
    if (!value) throw new Error('value should be true');
  });

  await test('should support multiple conditions', async () => {
    const cv = new ConditionVariable();
    let x = 0;
    let y = 0;

    const w1 = cv.wait(() => x === 1);
    const w2 = cv.wait(() => y === 1);

    x = 1;
    cv.notify();
    await w1;

    y = 1;
    cv.notify();
    await w2;

    if (x !== 1 || y !== 1) throw new Error('both should be 1');
  });

  await test('should handle notify with no waiters', () => {
    const cv = new ConditionVariable();
    cv.notify();
    cv.notifyAll();
  });

  console.log('✅ All tests passed');
}

main();
