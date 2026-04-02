/**
 * Assertions 测试
 *
 * 运行: npx tsx src/infra/assertions.test.ts
 */

import { assert, invariant, assertNever, assertDefined, assertType } from './assertions.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

async function testAssert() {
  try {
    assert(true, 'should not throw');
    console.log('✓ testAssert: true condition');
  } catch {
    throw new Error('assert(true) should not throw');
  }

  try {
    assert(false, 'test message');
    throw new Error('assert(false) should throw');
  } catch (err: any) {
    if (err.message.includes('test message')) {
      console.log('✓ testAssert: false condition');
    } else {
      throw err;
    }
  }
}

async function testInvariant() {
  try {
    invariant(true, 'should not throw');
    console.log('✓ testInvariant: true condition');
  } catch {
    throw new Error('invariant(true) should not throw');
  }

  try {
    invariant(false, 'invariant violation');
    throw new Error('invariant(false) should throw');
  } catch (err: any) {
    if (err.message.includes('invariant violation')) {
      console.log('✓ testInvariant: false condition');
    } else {
      throw err;
    }
  }
}

async function testAssertDefined() {
  const value: string | undefined = 'hello';
  const result = assertDefined(value, 'should be defined');
  if (result === 'hello') {
    console.log('✓ testAssertDefined: defined value');
  } else {
    throw new Error('assertDefined should return value');
  }

  try {
    assertDefined(undefined, 'test undefined');
    throw new Error('assertDefined(undefined) should throw');
  } catch (err: any) {
    if (err.message.includes('test undefined')) {
      console.log('✓ testAssertDefined: undefined value');
    } else {
      throw err;
    }
  }
}

async function testAssertType() {
  const value: string | number = 'hello';
  if (typeof value === 'string') {
    const result = assertType<string>(value);
    if (result === 'hello') {
      console.log('✓ testAssertType: type assertion');
    } else {
      throw new Error('assertType should return value');
    }
  }
}

// ─── 运行测试 ────────────────────────────────────────────────────────

async function runTests() {
  try {
    await testAssert();
    await testInvariant();
    await testAssertDefined();
    await testAssertType();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
