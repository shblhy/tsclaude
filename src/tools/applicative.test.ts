import { Applicative } from './applicative.js';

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
  await test('should create applicative', () => {
    const app = Applicative.of(42);
    assert(app.value() === 42, 'Should be 42');
  });

  await test('should map value', () => {
    const app = Applicative.of(10);
    const result = app.map(x => x * 2);
    assert(result.value() === 20, 'Should be 20');
  });

  await test('should apply function', () => {
    const app = Applicative.of(10);
    const fn = Applicative.of((x: number) => x * 2);
    const result = app.ap(fn);
    assert(result.value() === 20, 'Should be 20');
  });

  await test('should lift2', () => {
    const app1 = Applicative.of(10);
    const app2 = Applicative.of(5);
    const result = Applicative.lift2((a, b) => a + b, app1, app2);
    assert(result.value() === 15, 'Should be 15');
  });

  await test('should sequence', () => {
    const apps = [
      Applicative.of(1),
      Applicative.of(2),
      Applicative.of(3)
    ];
    const result = Applicative.sequence(apps);
    const values = result.value();
    assert(values.length === 3, 'Should have 3 values');
    assert(values[0] === 1, 'First should be 1');
    assert(values[1] === 2, 'Second should be 2');
    assert(values[2] === 3, 'Third should be 3');
  });

  console.log('✅ All tests passed');
}

runTests();
