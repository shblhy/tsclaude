import { Option } from './option.js';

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
  await test('should create some value', () => {
    const opt = Option.some(42);
    assert(opt.isSome() === true, 'Should be some');
    assert(opt.isNone() === false, 'Should not be none');
  });

  await test('should create none value', () => {
    const opt = Option.none<number>();
    assert(opt.isSome() === false, 'Should not be some');
    assert(opt.isNone() === true, 'Should be none');
  });

  await test('should transform some value', () => {
    const opt = Option.some(10);
    const result = opt.map(x => x * 2);
    assert(result.getOrElse(0) === 20, 'Should be 20');
  });

  await test('should not transform none value', () => {
    const opt = Option.none<number>();
    const result = opt.map(x => x * 2);
    assert(result.isNone() === true, 'Should remain none');
  });

  await test('should chain some values', () => {
    const opt = Option.some(10);
    const result = opt.flatMap(x => Option.some(x * 2));
    assert(result.getOrElse(0) === 20, 'Should be 20');
  });

  await test('should not chain none values', () => {
    const opt = Option.none<number>();
    const result = opt.flatMap(x => Option.some(x * 2));
    assert(result.isNone() === true, 'Should remain none');
  });

  await test('should return some value', () => {
    const opt = Option.some(42);
    assert(opt.getOrElse(0) === 42, 'Should be 42');
  });

  await test('should return default for none', () => {
    const opt = Option.none<number>();
    assert(opt.getOrElse(0) === 0, 'Should be 0');
  });

  await test('should filter some value', () => {
    const opt = Option.some(10);
    const result = opt.filter(x => x > 5);
    assert(result.isSome() === true, 'Should be some');
  });

  await test('should filter out some value', () => {
    const opt = Option.some(10);
    const result = opt.filter(x => x > 20);
    assert(result.isNone() === true, 'Should be none');
  });

  await test('should return alternative', () => {
    const opt = Option.none<number>();
    const result = opt.orElse(() => Option.some(42));
    assert(result.getOrElse(0) === 42, 'Should be 42');
  });

  await test('should not return alternative for some', () => {
    const opt = Option.some(10);
    const result = opt.orElse(() => Option.some(42));
    assert(result.getOrElse(0) === 10, 'Should be 10');
  });

  console.log('✅ All tests passed');
}

runTests();
