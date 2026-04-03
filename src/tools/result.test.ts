import { Result } from './result.js';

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
  await test('should create ok result', () => {
    const result = Result.ok<number, string>(42);
    assert(result.isOk() === true, 'Should be ok');
    assert(result.isErr() === false, 'Should not be err');
  });

  await test('should create err result', () => {
    const result = Result.err<number, string>('error');
    assert(result.isOk() === false, 'Should not be ok');
    assert(result.isErr() === true, 'Should be err');
  });

  await test('should map ok value', () => {
    const result = Result.ok<number, string>(10);
    const mapped = result.map(x => x * 2);
    assert(mapped.unwrap() === 20, 'Should be 20');
  });

  await test('should not map err value', () => {
    const result = Result.err<number, string>('error');
    const mapped = result.map(x => x * 2);
    assert(mapped.isErr() === true, 'Should remain err');
  });

  await test('should map error', () => {
    const result = Result.err<number, string>('error');
    const mapped = result.mapErr(e => e.toUpperCase());
    assert(mapped.unwrapErr() === 'ERROR', 'Should be ERROR');
  });

  await test('should not map ok error', () => {
    const result = Result.ok<number, string>(42);
    const mapped = result.mapErr(e => e.toUpperCase());
    assert(mapped.isOk() === true, 'Should remain ok');
  });

  await test('should unwrap ok value', () => {
    const result = Result.ok<number, string>(42);
    assert(result.unwrap() === 42, 'Should be 42');
  });

  await test('should throw on unwrap err', () => {
    const result = Result.err<number, string>('error');
    let threw = false;
    try {
      result.unwrap();
    } catch {
      threw = true;
    }
    assert(threw === true, 'Should throw');
  });

  await test('should unwrap error', () => {
    const result = Result.err<number, string>('error');
    assert(result.unwrapErr() === 'error', 'Should be error');
  });

  await test('should throw on unwrapErr ok', () => {
    const result = Result.ok<number, string>(42);
    let threw = false;
    try {
      result.unwrapErr();
    } catch {
      threw = true;
    }
    assert(threw === true, 'Should throw');
  });

  await test('should unwrap or default', () => {
    const result = Result.err<number, string>('error');
    assert(result.unwrapOr(0) === 0, 'Should be 0');
  });

  await test('should unwrap ok value with unwrapOr', () => {
    const result = Result.ok<number, string>(42);
    assert(result.unwrapOr(0) === 42, 'Should be 42');
  });

  await test('should match ok', () => {
    const result = Result.ok<number, string>(42);
    const matched = result.match(
      val => `Value: ${val}`,
      err => `Error: ${err}`
    );
    assert(matched === 'Value: 42', 'Should be Value: 42');
  });

  await test('should match err', () => {
    const result = Result.err<number, string>('error');
    const matched = result.match(
      val => `Value: ${val}`,
      err => `Error: ${err}`
    );
    assert(matched === 'Error: error', 'Should be Error: error');
  });

  console.log('✅ All tests passed');
}

runTests();
