import { Exchanger } from './exchanger';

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
  await test('should exchange values between two parties', async () => {
    const exchanger = new Exchanger<string>();

    const p1 = exchanger.exchange('A');
    const p2 = exchanger.exchange('B');

    const [r1, r2] = await Promise.all([p1, p2]);

    if (r1 !== 'B') throw new Error('r1 should be B');
    if (r2 !== 'A') throw new Error('r2 should be A');
  });

  await test('should block until partner arrives', async () => {
    const exchanger = new Exchanger<number>();
    let completed = false;

    const p1 = exchanger.exchange(1).then(val => {
      completed = true;
      return val;
    });

    await new Promise(resolve => setTimeout(resolve, 10));
    if (completed) throw new Error('should not complete yet');

    const r2 = await exchanger.exchange(2);
    if (r2 !== 1) throw new Error('r2 should be 1');

    const r1 = await p1;
    if (r1 !== 2) throw new Error('r1 should be 2');
    if (!completed) throw new Error('should be completed');
  });

  await test('should support multiple exchanges', async () => {
    const exchanger = new Exchanger<string>();

    const [r1, r2] = await Promise.all([
      exchanger.exchange('first'),
      exchanger.exchange('second')
    ]);

    if (r1 !== 'second') throw new Error('r1 should be second');
    if (r2 !== 'first') throw new Error('r2 should be first');

    const [r3, r4] = await Promise.all([
      exchanger.exchange('third'),
      exchanger.exchange('fourth')
    ]);

    if (r3 !== 'fourth') throw new Error('r3 should be fourth');
    if (r4 !== 'third') throw new Error('r4 should be third');
  });

  await test('should handle different types', async () => {
    const exchanger = new Exchanger<{ id: number }>();

    const [r1, r2] = await Promise.all([
      exchanger.exchange({ id: 1 }),
      exchanger.exchange({ id: 2 })
    ]);

    if (r1.id !== 2) throw new Error('r1.id should be 2');
    if (r2.id !== 1) throw new Error('r2.id should be 1');
  });

  await test('should support timeout', async () => {
    const exchanger = new Exchanger<string>();
    let rejected = false;

    try {
      await exchanger.exchange('test', 50);
    } catch (err) {
      rejected = true;
      if (!(err instanceof Error)) throw new Error('should be Error');
      if (err.message !== 'Exchange timeout') throw new Error('should be timeout error');
    }

    if (!rejected) throw new Error('should reject');
  });

  await test('should complete before timeout if partner arrives', async () => {
    const exchanger = new Exchanger<string>();

    const p1 = exchanger.exchange('A', 100);

    await new Promise(resolve => setTimeout(resolve, 10));

    const r2 = await exchanger.exchange('B');
    const r1 = await p1;

    if (r1 !== 'B') throw new Error('r1 should be B');
    if (r2 !== 'A') throw new Error('r2 should be A');
  });

  console.log('✅ All tests passed');
}

main();

