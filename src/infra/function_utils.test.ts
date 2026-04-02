/**
 * FunctionUtils 测试
 *
 * 运行: npx tsx src/infra/function_utils.test.ts
 */

import { once, noop, identity, constant, compose, pipe } from './function_utils.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testOnce() {
  let count = 0;
  const fn = once(() => ++count);

  assert(fn() === 1, 'first call should return 1');
  assert(fn() === 1, 'second call should return cached 1');
  assert(fn() === 1, 'third call should return cached 1');
  assert(count === 1, 'should only execute once');
  console.log('✓ testOnce');
}

async function testOnceWithArgs() {
  const fn = once((a: number, b: number) => a + b);

  assert(fn(2, 3) === 5, 'first call should compute');
  assert(fn(10, 20) === 5, 'second call should return cached result');
  console.log('✓ testOnceWithArgs');
}

async function testNoop() {
  const result = noop();
  assert(result === undefined, 'should return undefined');
  console.log('✓ testNoop');
}

async function testIdentity() {
  assert(identity(42) === 42, 'should return number');
  assert(identity('hello') === 'hello', 'should return string');
  const obj = { a: 1 };
  assert(identity(obj) === obj, 'should return same object');
  console.log('✓ testIdentity');
}

async function testConstant() {
  const fn = constant(42);
  assert(fn() === 42, 'should return constant value');
  assert(fn() === 42, 'should always return same value');
  console.log('✓ testConstant');
}

async function testCompose() {
  const add1 = (x: number) => x + 1;
  const mul2 = (x: number) => x * 2;
  const fn = compose(mul2, add1);

  assert(fn(5) === 12, 'should compose right-to-left: (5+1)*2=12');
  console.log('✓ testCompose');
}

async function testComposeMultiple() {
  const add1 = (x: number) => x + 1;
  const mul2 = (x: number) => x * 2;
  const sub3 = (x: number) => x - 3;
  const fn = compose(sub3, mul2, add1);

  assert(fn(5) === 9, 'should compose: ((5+1)*2)-3=9');
  console.log('✓ testComposeMultiple');
}

async function testPipe() {
  const add1 = (x: number) => x + 1;
  const mul2 = (x: number) => x * 2;
  const fn = pipe(add1, mul2);

  assert(fn(5) === 12, 'should pipe left-to-right: (5+1)*2=12');
  console.log('✓ testPipe');
}

async function testPipeMultiple() {
  const add1 = (x: number) => x + 1;
  const mul2 = (x: number) => x * 2;
  const sub3 = (x: number) => x - 3;
  const fn = pipe(add1, mul2, sub3);

  assert(fn(5) === 9, 'should pipe: ((5+1)*2)-3=9');
  console.log('✓ testPipeMultiple');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testOnce();
    await testOnceWithArgs();
    await testNoop();
    await testIdentity();
    await testConstant();
    await testCompose();
    await testComposeMultiple();
    await testPipe();
    await testPipeMultiple();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
