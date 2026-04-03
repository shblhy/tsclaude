import { Interpreter } from './interpreter';

async function test(name: string, fn: () => Promise<void>) {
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

async function testInterpreter() {
  const interpreter = new Interpreter<number>();

  interpreter.define('add', (a: number, b: number) => a + b);
  interpreter.define('mul', (a: number, b: number) => a * b);

  const result1 = interpreter.eval('add', 2, 3);
  assert(result1 === 5, 'add should return 5');

  const result2 = interpreter.eval('mul', 4, 5);
  assert(result2 === 20, 'mul should return 20');
}

async function testUndefined() {
  const interpreter = new Interpreter<number>();

  try {
    interpreter.eval('unknown', 1, 2);
    throw new Error('should have thrown');
  } catch (e: any) {
    assert(e.message.includes('not defined'), 'should throw not defined error');
  }
}

async function main() {
  await test('should interpret expressions', testInterpreter);
  await test('should throw on undefined operation', testUndefined);
  console.log('All tests passed!');
}

main();
