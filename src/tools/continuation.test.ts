import { Continuation } from './continuation.js';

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
  await test('should create continuation', () => {
    const cont = Continuation.of<string, number>(42);
    const result = cont.run(x => `Value: ${x}`);
    assert(result === 'Value: 42', 'Should be "Value: 42"');
  });

  await test('should map value', () => {
    const cont = Continuation.of<string, number>(10);
    const mapped = cont.map(x => x * 2);
    const result = mapped.run(x => `Result: ${x}`);
    assert(result === 'Result: 20', 'Should be "Result: 20"');
  });

  await test('should flatMap', () => {
    const cont = Continuation.of<string, number>(5);
    const flatMapped = cont.flatMap(x => Continuation.of(x * 3));
    const result = flatMapped.run(x => `Value: ${x}`);
    assert(result === 'Value: 15', 'Should be "Value: 15"');
  });

  await test('should support callCC for early exit', () => {
    const cont = Continuation.callCC<number, number>(exit => {
      return Continuation.of<number, number>(10)
        .flatMap(x => {
          if (x > 5) return exit(100);
          return Continuation.of(x * 2);
        });
    });
    const result = cont.run(x => x);
    assert(result === 100, 'Should be 100');
  });

  await test('should support callCC without early exit', () => {
    const cont = Continuation.callCC<number, number>(exit => {
      return Continuation.of<number, number>(3)
        .flatMap(x => {
          if (x > 5) return exit(100);
          return Continuation.of(x * 2);
        });
    });
    const result = cont.run(x => x);
    assert(result === 6, 'Should be 6');
  });

  console.log('✅ All tests passed');
}

runTests();
