import { Lazy } from './lazy.js';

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
  await test('should compute value lazily', () => {
    let callCount = 0;
    const lazy = new Lazy(() => {
      callCount++;
      return 42;
    });

    assert(callCount === 0, 'Expected factory not called yet');
    assert(lazy.isComputed() === false, 'Expected not computed');

    const value = lazy.value();
    assert(value === 42, 'Expected 42');
    assert(callCount === 1, 'Expected factory called once');
    assert(lazy.isComputed() === true, 'Expected computed');

    const value2 = lazy.value();
    assert(value2 === 42, 'Expected 42');
    assert(callCount === 1, 'Expected factory still called once');
  });

  await test('should reset lazy value', () => {
    let callCount = 0;
    const lazy = new Lazy(() => {
      callCount++;
      return 42;
    });

    lazy.value();
    assert(callCount === 1, 'Expected 1 call');
    assert(lazy.isComputed() === true, 'Expected computed');

    lazy.reset();
    assert(lazy.isComputed() === false, 'Expected not computed after reset');

    lazy.value();
    assert(callCount === 2, 'Expected 2 calls after reset');
  });

  await test('should map lazy values', () => {
    let callCount = 0;
    const lazy = new Lazy(() => {
      callCount++;
      return 10;
    });

    const mapped = lazy.map((x) => x * 2);
    assert(callCount === 0, 'Expected factory not called yet');

    const value = mapped.value();
    assert(value === 20, 'Expected 20');
    assert(callCount === 1, 'Expected factory called once');
  });

  await test('should chain map operations', () => {
    const lazy = new Lazy(() => 5);
    const result = lazy.map((x) => x * 2).map((x) => x + 1).map((x) => x.toString());

    assert(result.value() === '11', 'Expected "11"');
  });

  console.log('所有测试通过！');
}

runTests();
