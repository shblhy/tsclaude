import { ArgumentParser } from './argument_parser';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}: ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg);
}

async function main() {
  await test('should parse simple flags', () => {
    const parser = new ArgumentParser();
    const result = parser.parse('--verbose --debug');
    assert(result.flags.verbose === true, 'Should have verbose flag');
    assert(result.flags.debug === true, 'Should have debug flag');
  });

  await test('should parse flags with values', () => {
    const parser = new ArgumentParser();
    const result = parser.parse('--name=test --count=5');
    assert(result.flags.name === 'test', 'Should have name value');
    assert(result.flags.count === '5', 'Should have count value');
  });

  await test('should parse short flags', () => {
    const parser = new ArgumentParser();
    const result = parser.parse('-v -d');
    assert(result.flags.v === true, 'Should have v flag');
    assert(result.flags.d === true, 'Should have d flag');
  });

  await test('should parse positional arguments', () => {
    const parser = new ArgumentParser();
    const result = parser.parse('file1.ts file2.ts --flag');
    assert(result.positional.length === 2, 'Should have 2 positional args');
    assert(result.positional[0] === 'file1.ts', 'Should have first file');
    assert(result.positional[1] === 'file2.ts', 'Should have second file');
  });

  await test('should handle quoted strings', () => {
    const parser = new ArgumentParser();
    const result = parser.parse('--message="hello world" --path="/tmp/test file.txt"');
    assert(result.flags.message === 'hello world', 'Should parse quoted message');
    assert(result.flags.path === '/tmp/test file.txt', 'Should parse quoted path');
  });

  await test('should handle mixed arguments', () => {
    const parser = new ArgumentParser();
    const result = parser.parse('input.txt --output=result.txt -v --format json');
    assert(result.positional[0] === 'input.txt', 'Should have positional');
    assert(result.flags.output === 'result.txt', 'Should have output flag');
    assert(result.flags.v === true, 'Should have v flag');
    assert(result.flags.format === 'json', 'Should have format value');
  });

  await test('should get raw string', () => {
    const parser = new ArgumentParser();
    const input = '--name=test file.txt';
    const result = parser.parse(input);
    assert(result.raw === input, 'Should preserve raw input');
  });

  console.log('✅ All tests passed');
}

main();
