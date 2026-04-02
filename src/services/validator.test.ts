/**
 * Validator 测试
 *
 * 运行: npx tsx src/services/validator.test.ts
 */

import { Validator, ValidationError } from './validator.js';

// ─── 测试用例 ────────────────────────────────────────────────────────

function testRequired() {
  const validator = new Validator();

  validator.required('name', 'John');
  assert(validator.isValid() === true, 'should pass with value');

  validator.required('email', '');
  assert(validator.isValid() === false, 'should fail with empty string');

  console.log('✓ testRequired');
}

function testEmail() {
  const validator = new Validator();

  validator.email('email', 'test@example.com');
  assert(validator.isValid() === true, 'should pass with valid email');

  validator.email('email', 'invalid');
  assert(validator.isValid() === false, 'should fail with invalid email');

  console.log('✓ testEmail');
}

function testMinMax() {
  let validator = new Validator();

  validator.min('age', 25, 18);
  assert(validator.isValid() === true, 'should pass when value >= min');

  validator = new Validator();
  validator.min('age', 15, 18);
  assert(validator.isValid() === false, 'should fail when value < min');

  validator = new Validator();
  validator.max('score', 85, 100);
  assert(validator.isValid() === true, 'should pass when value <= max');

  validator = new Validator();
  validator.max('score', 105, 100);
  assert(validator.isValid() === false, 'should fail when value > max');

  console.log('✓ testMinMax');
}

function testPattern() {
  const validator = new Validator();

  validator.pattern('phone', '123-456-7890', /^\d{3}-\d{3}-\d{4}$/);
  assert(validator.isValid() === true, 'should pass with matching pattern');

  validator.pattern('phone', '1234567890', /^\d{3}-\d{3}-\d{4}$/);
  assert(validator.isValid() === false, 'should fail with non-matching pattern');

  console.log('✓ testPattern');
}

function testCustom() {
  const validator = new Validator();

  validator.custom('password', 'Abc123!', (value) => {
    return value.length >= 6 && /[A-Z]/.test(value) && /[0-9]/.test(value);
  }, 'Password must be at least 6 characters with uppercase and number');

  assert(validator.isValid() === true, 'should pass custom validation');

  validator.custom('password', 'abc', (value) => {
    return value.length >= 6;
  }, 'Password too short');

  assert(validator.isValid() === false, 'should fail custom validation');

  console.log('✓ testCustom');
}

function testGetErrors() {
  const validator = new Validator();

  validator.required('name', '');
  validator.email('email', 'invalid');

  const errors = validator.getErrors();
  assert(errors.length === 2, 'should have 2 errors');
  assert(errors[0].field === 'name', 'should have name error');
  assert(errors[1].field === 'email', 'should have email error');

  console.log('✓ testGetErrors');
}

function testThrowIfInvalid() {
  const validator = new Validator();

  validator.required('name', '');

  let threw = false;
  try {
    validator.throwIfInvalid();
  } catch (e) {
    threw = true;
    assert(e instanceof ValidationError, 'should throw ValidationError');
  }

  assert(threw === true, 'should throw error');

  console.log('✓ testThrowIfInvalid');
}

// ─── 运行测试 ────────────────────────────────────────────────────────

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function runTests() {
  try {
    testRequired();
    testEmail();
    testMinMax();
    testPattern();
    testCustom();
    testGetErrors();
    testThrowIfInvalid();
    console.log('\n✅ All tests passed');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
    process.exit(1);
  }
}

runTests();
