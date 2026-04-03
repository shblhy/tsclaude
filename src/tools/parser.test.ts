import { Parser } from './parser.js';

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
  await test('should parse JSON safely', () => {
    const obj = Parser.parseJSON<{ name: string }>('{"name":"test"}');
    assert(obj?.name === 'test', 'Expected parsed object');

    const invalid = Parser.parseJSON('invalid', { default: true });
    assert(invalid.default === true, 'Expected default value');
  });

  await test('should parse query string', () => {
    const result = Parser.parseQueryString('key1=value1&key2=value2');
    assert(result.key1 === 'value1', 'Expected value1');
    assert(result.key2 === 'value2', 'Expected value2');
  });

  await test('should parse CSV', () => {
    const csv = 'name,age\nAlice,30\nBob,25';
    const result = Parser.parseCSV(csv);
    assert(result.length === 2, 'Expected 2 rows');
    assert(result[0].name === 'Alice', 'Expected Alice');
    assert(result[0].age === '30', 'Expected 30');
    assert(result[1].name === 'Bob', 'Expected Bob');
  });

  await test('should parse markdown to HTML', () => {
    const md = '# Title\n## Subtitle\n**bold** and *italic*';
    const html = Parser.parseMarkdown(md);
    assert(html.includes('<h1>Title</h1>'), 'Expected h1');
    assert(html.includes('<h2>Subtitle</h2>'), 'Expected h2');
    assert(html.includes('<strong>bold</strong>'), 'Expected strong');
    assert(html.includes('<em>italic</em>'), 'Expected em');
  });

  await test('should strip HTML tags', () => {
    const html = '<div>Hello <strong>World</strong></div>';
    const text = Parser.parseHTML(html);
    assert(text === 'Hello World', 'Expected plain text');
  });

  await test('should parse numbers safely', () => {
    assert(Parser.parseNumber('42') === 42, 'Expected 42');
    assert(Parser.parseNumber('3.14') === 3.14, 'Expected 3.14');
    assert(Parser.parseNumber('invalid', 0) === 0, 'Expected default value');
  });

  await test('should parse booleans', () => {
    assert(Parser.parseBoolean('true') === true, 'Expected true');
    assert(Parser.parseBoolean('1') === true, 'Expected true for 1');
    assert(Parser.parseBoolean('false') === false, 'Expected false');
    assert(Parser.parseBoolean('0') === false, 'Expected false for 0');
  });

  await test('should parse dates', () => {
    const date = Parser.parseDate('2024-01-01');
    assert(date !== null, 'Expected valid date');
    assert(date?.getFullYear() === 2024, 'Expected 2024');

    const invalid = Parser.parseDate('invalid');
    assert(invalid === null, 'Expected null for invalid date');
  });

  console.log('所有测试通过！');
}

runTests();
