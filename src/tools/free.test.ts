import { Free } from './free.js';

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

class Box<A> {
  constructor(public value: A) {}
  map<B>(fn: (a: A) => B): Box<B> {
    return new Box(fn(this.value));
  }
}

async function runTests() {
  await test('should create pure value', () => {
    const free = Free.pure<Box<number>, number>(42);
    const result = free.fold(
      x => x,
      f => -1
    );
    assert(result === 42, 'Should be 42');
  });

  await test('should lift functor', () => {
    const box = new Box(10);
    const free = Free.liftF<Box<number>, number>(box);
    const result = free.fold(
      x => -1,
      f => (f as Box<number>).value
    );
    assert(result === 10, 'Should be 10');
  });

  await test('should map pure value', () => {
    const free = Free.pure<Box<number>, number>(5);
    const mapped = free.map(x => x * 2);
    const result = mapped.fold(
      x => x,
      f => -1
    );
    assert(result === 10, 'Should be 10');
  });

  await test('should flatMap pure value', () => {
    const free = Free.pure<Box<number>, number>(5);
    const flatMapped = free.flatMap(x => Free.pure(x * 3));
    const result = flatMapped.fold(
      x => x,
      f => -1
    );
    assert(result === 15, 'Should be 15');
  });

  await test('should fold pure', () => {
    const free = Free.pure<Box<number>, number>(100);
    const result = free.fold(
      x => `Pure: ${x}`,
      f => 'Impure'
    );
    assert(result === 'Pure: 100', 'Should be "Pure: 100"');
  });

  await test('should fold impure', () => {
    const box = new Box(50);
    const free = Free.liftF<Box<number>, number>(box);
    const result = free.fold(
      x => 'Pure',
      f => `Impure: ${(f as Box<number>).value}`
    );
    assert(result === 'Impure: 50', 'Should be "Impure: 50"');
  });

  console.log('✅ All tests passed');
}

runTests();
