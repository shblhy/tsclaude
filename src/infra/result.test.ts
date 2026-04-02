/**
 * Result 测试
 *
 * 运行: npx tsx src/infra/result.test.ts
 */

import { Result, ok, err } from './result.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testOk() {
  const result = ok(42);

  assert(result.isOk() === true, 'should be ok');
  assert(result.isErr() === false, 'should not be err');
  assert(result.unwrap() === 42, 'should unwrap value');

  console.log('✓ testOk');
}

function testErr() {
  const result = err('error message');

  assert(result.isOk() === false, 'should not be ok');
  assert(result.isErr() === true, 'should be err');
  assert(result.unwrapErr() === 'error message', 'should unwrap error');

  console.log('✓ testErr');
}

function testMap() {
  const result = ok(10);
  const mapped = result.map(x => x * 2);

  assert(mapped.unwrap() === 20, 'should map ok value');

  const errResult = err('fail');
  const mappedErr = errResult.map(x => x * 2);

  assert(mappedErr.isErr() === true, 'should not map err value');

  console.log('✓ testMap');
}

function testMapErr() {
  const result = err('error');
  const mapped = result.mapErr(e => `Error: ${e}`);

  assert(mapped.unwrapErr() === 'Error: error', 'should map error');

  const okResult = ok(10);
  const mappedOk = okResult.mapErr(e => `Error: ${e}`);

  assert(mappedOk.isOk() === true, 'should not map ok value');

  console.log('✓ testMapErr');
}

function testUnwrapOr() {
  const okResult = ok(42);
  assert(okResult.unwrapOr(0) === 42, 'should return ok value');

  const errResult = err('fail');
  assert(errResult.unwrapOr(0) === 0, 'should return default value');

  console.log('✓ testUnwrapOr');
}

function testUnwrapThrows() {
  const result = err('error');
  let threw = false;

  try {
    result.unwrap();
  } catch (e) {
    threw = true;
  }

  assert(threw === true, 'should throw when unwrapping err');

  console.log('✓ testUnwrapThrows');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testOk();
    testErr();
    testMap();
    testMapErr();
    testUnwrapOr();
    testUnwrapThrows();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
