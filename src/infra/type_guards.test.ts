/**
 * TypeGuards 测试
 *
 * 运行: npx tsx src/infra/type_guards.test.ts
 */

import {
  isString, isNumber, isBoolean, isObject, isArray, isFunction,
  isNull, isUndefined, isNil, isPrimitive, isPlainObject
} from './type_guards.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testIsString() {
  assert(isString('hello'), 'should return true for string');
  assert(isString(''), 'should return true for empty string');
  assert(!isString(123), 'should return false for number');
  assert(!isString(null), 'should return false for null');
  console.log('✓ testIsString');
}

async function testIsNumber() {
  assert(isNumber(123), 'should return true for number');
  assert(isNumber(0), 'should return true for zero');
  assert(isNumber(NaN), 'should return true for NaN');
  assert(!isNumber('123'), 'should return false for string');
  console.log('✓ testIsNumber');
}

async function testIsBoolean() {
  assert(isBoolean(true), 'should return true for true');
  assert(isBoolean(false), 'should return true for false');
  assert(!isBoolean(1), 'should return false for number');
  assert(!isBoolean('true'), 'should return false for string');
  console.log('✓ testIsBoolean');
}

async function testIsObject() {
  assert(isObject({}), 'should return true for object');
  assert(isObject([]), 'should return true for array');
  assert(isObject(new Date()), 'should return true for Date');
  assert(!isObject(null), 'should return false for null');
  assert(!isObject('hello'), 'should return false for string');
  console.log('✓ testIsObject');
}

async function testIsArray() {
  assert(isArray([]), 'should return true for array');
  assert(isArray([1, 2, 3]), 'should return true for non-empty array');
  assert(!isArray({}), 'should return false for object');
  assert(!isArray('hello'), 'should return false for string');
  console.log('✓ testIsArray');
}

async function testIsFunction() {
  assert(isFunction(() => {}), 'should return true for arrow function');
  assert(isFunction(function() {}), 'should return true for function');
  assert(!isFunction({}), 'should return false for object');
  assert(!isFunction(null), 'should return false for null');
  console.log('✓ testIsFunction');
}

async function testIsNull() {
  assert(isNull(null), 'should return true for null');
  assert(!isNull(undefined), 'should return false for undefined');
  assert(!isNull(0), 'should return false for zero');
  assert(!isNull(''), 'should return false for empty string');
  console.log('✓ testIsNull');
}

async function testIsUndefined() {
  assert(isUndefined(undefined), 'should return true for undefined');
  assert(!isUndefined(null), 'should return false for null');
  assert(!isUndefined(0), 'should return false for zero');
  console.log('✓ testIsUndefined');
}

async function testIsNil() {
  assert(isNil(null), 'should return true for null');
  assert(isNil(undefined), 'should return true for undefined');
  assert(!isNil(0), 'should return false for zero');
  assert(!isNil(''), 'should return false for empty string');
  console.log('✓ testIsNil');
}

async function testIsPrimitive() {
  assert(isPrimitive('hello'), 'should return true for string');
  assert(isPrimitive(123), 'should return true for number');
  assert(isPrimitive(true), 'should return true for boolean');
  assert(isPrimitive(null), 'should return true for null');
  assert(isPrimitive(undefined), 'should return true for undefined');
  assert(!isPrimitive({}), 'should return false for object');
  assert(!isPrimitive([]), 'should return false for array');
  console.log('✓ testIsPrimitive');
}

async function testIsPlainObject() {
  assert(isPlainObject({}), 'should return true for plain object');
  assert(isPlainObject({ a: 1 }), 'should return true for object literal');
  assert(!isPlainObject([]), 'should return false for array');
  assert(!isPlainObject(new Date()), 'should return false for Date');
  assert(!isPlainObject(null), 'should return false for null');
  console.log('✓ testIsPlainObject');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function runTests() {
  try {
    await testIsString();
    await testIsNumber();
    await testIsBoolean();
    await testIsObject();
    await testIsArray();
    await testIsFunction();
    await testIsNull();
    await testIsUndefined();
    await testIsNil();
    await testIsPrimitive();
    await testIsPlainObject();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
