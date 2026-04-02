/**
 * ObjectUtils 测试
 *
 * 运行: npx tsx src/infra/object_utils.test.ts
 */

import { deepClone, deepMerge, deepEqual, pick, omit } from './object_utils.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testDeepClone() {
  const obj = { a: 1, b: { c: 2, d: [3, 4] } };
  const cloned = deepClone(obj);

  assert(cloned !== obj, 'should create new object');
  assert(cloned.b !== obj.b, 'should clone nested objects');
  assert(cloned.b.d !== obj.b.d, 'should clone nested arrays');
  assert(cloned.b.c === 2, 'should preserve values');

  cloned.b.c = 99;
  assert(obj.b.c === 2, 'should not affect original');
  console.log('✓ testDeepClone');
}

async function testDeepCloneWithDate() {
  const obj = { date: new Date('2024-01-01'), num: 42 };
  const cloned = deepClone(obj);

  assert(cloned.date instanceof Date, 'should preserve Date type');
  assert(cloned.date.getTime() === obj.date.getTime(), 'should preserve Date value');
  assert(cloned.date !== obj.date, 'should create new Date instance');
  console.log('✓ testDeepCloneWithDate');
}

async function testDeepMerge() {
  const target = { a: 1, b: { c: 2, d: 3 } };
  const source = { b: { c: 99, e: 4 }, f: 5 };
  const result = deepMerge(target, source);

  assert(result.a === 1, 'should keep target properties');
  assert(result.b.c === 99, 'should override nested properties');
  assert(result.b.d === 3, 'should keep non-overridden nested properties');
  assert(result.b.e === 4, 'should add new nested properties');
  assert(result.f === 5, 'should add new top-level properties');
  console.log('✓ testDeepMerge');
}

async function testDeepMergeArrays() {
  const target = { arr: [1, 2] };
  const source = { arr: [3, 4] };
  const result = deepMerge(target, source);

  assert(Array.isArray(result.arr), 'should preserve array type');
  assert(result.arr.length === 2, 'should replace arrays');
  assert(result.arr[0] === 3 && result.arr[1] === 4, 'should use source array');
  console.log('✓ testDeepMergeArrays');
}

async function testDeepEqual() {
  const obj1 = { a: 1, b: { c: 2, d: [3, 4] } };
  const obj2 = { a: 1, b: { c: 2, d: [3, 4] } };
  const obj3 = { a: 1, b: { c: 2, d: [3, 5] } };

  assert(deepEqual(obj1, obj2), 'should return true for equal objects');
  assert(!deepEqual(obj1, obj3), 'should return false for different objects');
  assert(deepEqual(null, null), 'should handle null');
  assert(!deepEqual(null, {}), 'should handle null vs object');
  console.log('✓ testDeepEqual');
}

async function testDeepEqualWithDate() {
  const obj1 = { date: new Date('2024-01-01') };
  const obj2 = { date: new Date('2024-01-01') };
  const obj3 = { date: new Date('2024-01-02') };

  assert(deepEqual(obj1, obj2), 'should return true for equal dates');
  assert(!deepEqual(obj1, obj3), 'should return false for different dates');
  console.log('✓ testDeepEqualWithDate');
}

async function testPick() {
  const obj = { a: 1, b: 2, c: 3, d: 4 };
  const result = pick(obj, ['a', 'c']);

  assert(Object.keys(result).length === 2, 'should pick 2 keys');
  assert(result.a === 1, 'should include picked key a');
  assert(result.c === 3, 'should include picked key c');
  assert(!('b' in result), 'should not include unpicked key b');
  console.log('✓ testPick');
}

async function testOmit() {
  const obj = { a: 1, b: 2, c: 3, d: 4 };
  const result = omit(obj, ['b', 'd']);

  assert(Object.keys(result).length === 2, 'should omit 2 keys');
  assert(result.a === 1, 'should include non-omitted key a');
  assert(result.c === 3, 'should include non-omitted key c');
  assert(!('b' in result), 'should not include omitted key b');
  console.log('✓ testOmit');
}

async function testDeepClonePrimitives() {
  assert(deepClone(42) === 42, 'should handle numbers');
  assert(deepClone('hello') === 'hello', 'should handle strings');
  assert(deepClone(true) === true, 'should handle booleans');
  assert(deepClone(null) === null, 'should handle null');
  assert(deepClone(undefined) === undefined, 'should handle undefined');
  console.log('✓ testDeepClonePrimitives');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testDeepClone();
    await testDeepCloneWithDate();
    await testDeepMerge();
    await testDeepMergeArrays();
    await testDeepEqual();
    await testDeepEqualWithDate();
    await testPick();
    await testOmit();
    await testDeepClonePrimitives();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
