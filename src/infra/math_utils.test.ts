/**
 * MathUtils 测试
 *
 * 运行: npx tsx src/infra/math_utils.test.ts
 */

import { clamp, range, sum, average, randomInt, randomFloat } from './math_utils.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testClamp() {
  assert(clamp(5, 0, 10) === 5, 'should return value within range');
  assert(clamp(-5, 0, 10) === 0, 'should clamp to min');
  assert(clamp(15, 0, 10) === 10, 'should clamp to max');
  assert(clamp(5, undefined, 10) === 5, 'should work with undefined min');
  assert(clamp(15, undefined, 10) === 10, 'should clamp to max with undefined min');
  assert(clamp(-5, 0, undefined) === 0, 'should clamp to min with undefined max');
  console.log('✓ testClamp');
}

async function testRange() {
  const r1 = range(5);
  assert(r1.length === 5, 'should create array of length 5');
  assert(r1[0] === 0 && r1[4] === 4, 'should start from 0');

  const r2 = range(2, 5);
  assert(r2.length === 3, 'should create array of length 3');
  assert(r2[0] === 2 && r2[2] === 4, 'should start from 2');

  const r3 = range(0, 10, 2);
  assert(r3.length === 5, 'should create array with step 2');
  assert(r3[0] === 0 && r3[4] === 8, 'should step by 2');
  console.log('✓ testRange');
}

async function testSum() {
  assert(sum([1, 2, 3, 4]) === 10, 'should sum array');
  assert(sum([]) === 0, 'should return 0 for empty array');
  assert(sum([5]) === 5, 'should return single value');
  console.log('✓ testSum');
}

async function testAverage() {
  assert(average([1, 2, 3, 4]) === 2.5, 'should calculate average');
  assert(average([5]) === 5, 'should return single value');
  assert(isNaN(average([])), 'should return NaN for empty array');
  console.log('✓ testAverage');
}

async function testRandomInt() {
  for (let i = 0; i < 100; i++) {
    const val = randomInt(0, 10);
    assert(val >= 0 && val <= 10, 'should be within range');
    assert(Number.isInteger(val), 'should be integer');
  }
  console.log('✓ testRandomInt');
}

async function testRandomFloat() {
  for (let i = 0; i < 100; i++) {
    const val = randomFloat(0, 1);
    assert(val >= 0 && val <= 1, 'should be within range');
  }
  console.log('✓ testRandomFloat');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testClamp();
    await testRange();
    await testSum();
    await testAverage();
    await testRandomInt();
    await testRandomFloat();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
