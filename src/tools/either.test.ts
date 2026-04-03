import { Either } from './either.js';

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
  await test('should create left value', () => {
    const either = Either.left<string, number>('error');
    assert(either.isLeft() === true, 'Should be left');
    assert(either.isRight() === false, 'Should not be right');
  });

  await test('should create right value', () => {
    const either = Either.right<string, number>(42);
    assert(either.isLeft() === false, 'Should not be left');
    assert(either.isRight() === true, 'Should be right');
  });

  await test('should transform right value', () => {
    const either = Either.right<string, number>(10);
    const result = either.map(x => x * 2);
    assert(result.getOrElse(0) === 20, 'Should be 20');
  });

  await test('should not transform left value', () => {
    const either = Either.left<string, number>('error');
    const result = either.map(x => x * 2);
    assert(result.isLeft() === true, 'Should remain left');
  });

  await test('should chain right values', () => {
    const either = Either.right<string, number>(10);
    const result = either.flatMap(x => Either.right(x * 2));
    assert(result.getOrElse(0) === 20, 'Should be 20');
  });

  await test('should not chain left values', () => {
    const either = Either.left<string, number>('error');
    const result = either.flatMap(x => Either.right(x * 2));
    assert(result.isLeft() === true, 'Should remain left');
  });

  await test('should return right value', () => {
    const either = Either.right<string, number>(42);
    assert(either.getOrElse(0) === 42, 'Should be 42');
  });

  await test('should return default for left', () => {
    const either = Either.left<string, number>('error');
    assert(either.getOrElse(0) === 0, 'Should be 0');
  });

  await test('should apply left function', () => {
    const either = Either.left<string, number>('error');
    const result = either.fold(
      err => `Error: ${err}`,
      val => `Value: ${val}`
    );
    assert(result === 'Error: error', 'Should be Error: error');
  });

  await test('should apply right function', () => {
    const either = Either.right<string, number>(42);
    const result = either.fold(
      err => `Error: ${err}`,
      val => `Value: ${val}`
    );
    assert(result === 'Value: 42', 'Should be Value: 42');
  });

  console.log('✅ All tests passed');
}

runTests();
