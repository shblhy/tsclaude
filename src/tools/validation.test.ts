import { Validation } from './validation.js';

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

function arrayEqual<T>(a: T[], b: T[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

async function runTests() {
  await test('should create success validation', () => {
    const v = Validation.success<string, number>(42);
    assert(v.isSuccess(), 'Should be success');
    assert(!v.isFailure(), 'Should not be failure');
  });

  await test('should create failure validation', () => {
    const v = Validation.failure<string, number>(['error1', 'error2']);
    assert(!v.isSuccess(), 'Should not be success');
    assert(v.isFailure(), 'Should be failure');
  });

  await test('should map success value', () => {
    const v = Validation.success<string, number>(10);
    const mapped = v.map(x => x * 2);
    assert(mapped.isSuccess(), 'Should be success');
    assert(mapped.getOrElse(0) === 20, 'Should be 20');
  });

  await test('should not map failure', () => {
    const v = Validation.failure<string, number>(['error']);
    const mapped = v.map(x => x * 2);
    assert(mapped.isFailure(), 'Should be failure');
  });

  await test('should get value or default', () => {
    const success = Validation.success<string, number>(42);
    const failure = Validation.failure<string, number>(['error']);
    assert(success.getOrElse(0) === 42, 'Should be 42');
    assert(failure.getOrElse(0) === 0, 'Should be 0');
  });

  await test('should get errors', () => {
    const v = Validation.failure<string, number>(['error1', 'error2']);
    const errors = v.getErrors();
    assert(arrayEqual(errors, ['error1', 'error2']), 'Should have errors');
  });

  await test('should apply function with ap', () => {
    const v = Validation.success<string, number>(10);
    const fn = Validation.success<string, (x: number) => number>(x => x * 2);
    const result = v.ap(fn);
    assert(result.isSuccess(), 'Should be success');
    assert(result.getOrElse(0) === 20, 'Should be 20');
  });

  await test('should accumulate errors with ap', () => {
    const v = Validation.failure<string, number>(['error1']);
    const fn = Validation.failure<string, (x: number) => number>(['error2']);
    const result = v.ap(fn);
    assert(result.isFailure(), 'Should be failure');
    const errors = result.getErrors();
    assert(arrayEqual(errors, ['error2', 'error1']), 'Should accumulate errors');
  });

  await test('should fold validation', () => {
    const success = Validation.success<string, number>(42);
    const failure = Validation.failure<string, number>(['error']);

    const r1 = success.fold(
      errors => 'failure',
      value => `success: ${value}`
    );
    assert(r1 === 'success: 42', 'Should be success: 42');

    const r2 = failure.fold(
      errors => `failure: ${errors.join(', ')}`,
      value => 'success'
    );
    assert(r2 === 'failure: error', 'Should be failure: error');
  });

  console.log('✅ All tests passed');
}

runTests();
