import { IO } from './io.js';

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
  await test('should create IO with value', () => {
    const io = IO.of(42);
    const result = io.run();
    assert(result === 42, 'Should be 42');
  });

  await test('should create IO with effect', () => {
    let counter = 0;
    const io = IO.of(() => ++counter);
    assert(counter === 0, 'Should not run yet');
    const result1 = io.run();
    assert(result1 === 1, 'Should be 1');
    const result2 = io.run();
    assert(result2 === 2, 'Should be 2');
  });

  await test('should map value', () => {
    const io = IO.of(10);
    const mapped = io.map(x => x * 2);
    const result = mapped.run();
    assert(result === 20, 'Should be 20');
  });

  await test('should flatMap', () => {
    const io = IO.of(5);
    const flatMapped = io.flatMap(x => IO.of(x * 3));
    const result = flatMapped.run();
    assert(result === 15, 'Should be 15');
  });

  await test('should defer side effects', () => {
    let executed = false;
    const io = IO.of(() => {
      executed = true;
      return 42;
    });
    assert(!executed, 'Should not execute yet');
    io.run();
    assert(executed, 'Should execute after run');
  });

  await test('should chain operations', () => {
    let log: string[] = [];
    const io = IO.of(() => {
      log.push('step1');
      return 1;
    })
      .map(x => {
        log.push('step2');
        return x + 1;
      })
      .flatMap(x => IO.of(() => {
        log.push('step3');
        return x * 2;
      }));

    assert(log.length === 0, 'Should not execute yet');
    const result = io.run();
    assert(result === 4, 'Should be 4');
    assert(log.length === 3, 'Should have 3 logs');
  });

  console.log('✅ All tests passed');
}

runTests();
