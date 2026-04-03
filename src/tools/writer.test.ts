import { Writer } from './writer.js';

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
  await test('should create writer with value and log', () => {
    const writer = Writer.of<string, number>(42, ['init']);
    const [value, log] = writer.run();
    assert(value === 42, 'Should be 42');
    assert(arrayEqual(log, ['init']), 'Should have log');
  });

  await test('should tell log', () => {
    const writer = Writer.tell<string>(['log entry']);
    const [value, log] = writer.run();
    assert(value === undefined, 'Should be undefined');
    assert(arrayEqual(log, ['log entry']), 'Should have log');
  });

  await test('should map value', () => {
    const writer = Writer.of<string, number>(10, ['start']);
    const mapped = writer.map(x => x * 2);
    const [value, log] = mapped.run();
    assert(value === 20, 'Should be 20');
    assert(arrayEqual(log, ['start']), 'Should preserve log');
  });

  await test('should flatMap and combine logs', () => {
    const writer = Writer.of<string, number>(5, ['first']);
    const flatMapped = writer.flatMap(x =>
      Writer.of(x * 2, ['second'])
    );
    const [value, log] = flatMapped.run();
    assert(value === 10, 'Should be 10');
    assert(arrayEqual(log, ['first', 'second']), 'Should combine logs');
  });

  await test('should get only log with execWriter', () => {
    const writer = Writer.of<string, number>(42, ['log1', 'log2']);
    const log = writer.execWriter();
    assert(arrayEqual(log, ['log1', 'log2']), 'Should get log');
  });

  await test('should get only value with evalWriter', () => {
    const writer = Writer.of<string, number>(42, ['log1', 'log2']);
    const value = writer.evalWriter();
    assert(value === 42, 'Should be 42');
  });

  await test('should chain operations', () => {
    const writer = Writer.of<string, number>(3, ['start'])
      .flatMap(x => Writer.of(x + 2, ['add 2']))
      .flatMap(x => Writer.of(x * 2, ['multiply 2']));

    const [value, log] = writer.run();
    assert(value === 10, 'Should be 10');
    assert(arrayEqual(log, ['start', 'add 2', 'multiply 2']), 'Should have all logs');
  });

  console.log('✅ All tests passed');
}

runTests();
