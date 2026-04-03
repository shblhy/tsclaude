import { Formatter } from './formatter.js';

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
  await test('should format numbers with commas', () => {
    assert(Formatter.formatNumber(1000) === '1,000', 'Expected 1,000');
    assert(Formatter.formatNumber(1000000) === '1,000,000', 'Expected 1,000,000');
    assert(Formatter.formatNumber(123) === '123', 'Expected 123');
  });

  await test('should format currency', () => {
    assert(Formatter.formatCurrency(1234.56, '$') === '$1,234.56', 'Expected $1,234.56');
    assert(Formatter.formatCurrency(99.99, '¥') === '¥99.99', 'Expected ¥99.99');
    assert(Formatter.formatCurrency(1000, '$') === '$1,000.00', 'Expected $1,000.00');
  });

  await test('should format percentages', () => {
    assert(Formatter.formatPercent(0.1234) === '12.34%', 'Expected 12.34%');
    assert(Formatter.formatPercent(0.5) === '50.00%', 'Expected 50.00%');
    assert(Formatter.formatPercent(1) === '100.00%', 'Expected 100.00%');
  });

  await test('should format bytes', () => {
    assert(Formatter.formatBytes(500) === '500.00 B', 'Expected 500.00 B');
    assert(Formatter.formatBytes(1024) === '1.00 KB', 'Expected 1.00 KB');
    assert(Formatter.formatBytes(1048576) === '1.00 MB', 'Expected 1.00 MB');
    assert(Formatter.formatBytes(1073741824) === '1.00 GB', 'Expected 1.00 GB');
  });

  await test('should format duration', () => {
    assert(Formatter.formatDuration(1000) === '1s', 'Expected 1s');
    assert(Formatter.formatDuration(60000) === '1m 0s', 'Expected 1m 0s');
    assert(Formatter.formatDuration(3661000) === '1h 1m 1s', 'Expected 1h 1m 1s');
    assert(Formatter.formatDuration(125000) === '2m 5s', 'Expected 2m 5s');
  });

  await test('should format phone numbers', () => {
    assert(Formatter.formatPhone('1234567890') === '(123) 456-7890', 'Expected (123) 456-7890');
    assert(Formatter.formatPhone('555-123-4567') === '(555) 123-4567', 'Expected (555) 123-4567');
  });

  await test('should format JSON', () => {
    const obj = { name: 'test', value: 42 };
    const formatted = Formatter.formatJSON(obj);
    assert(formatted.includes('  '), 'Expected indentation');
    assert(formatted.includes('"name": "test"'), 'Expected formatted JSON');
  });

  await test('should format lists', () => {
    assert(Formatter.formatList(['a', 'b', 'c']) === 'a, b, c', 'Expected a, b, c');
    assert(Formatter.formatList(['x', 'y'], ' | ') === 'x | y', 'Expected x | y');
    assert(Formatter.formatList([]) === '', 'Expected empty string');
  });

  console.log('所有测试通过！');
}

runTests();
