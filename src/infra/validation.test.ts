/**
 * Validation 测试
 *
 * 运行: npx tsx src/infra/validation.test.ts
 */

import { Validation } from './validation.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testSuccess() {
  const v = Validation.success<string, number>(42);
  assert(v.isSuccess() === true, 'should be success');
  assert(v.isFailure() === false, 'should not be failure');
  console.log('✓ testSuccess');
}

function testFailure() {
  const v = Validation.failure<string, number>(['error1', 'error2']);
  assert(v.isSuccess() === false, 'should not be success');
  assert(v.isFailure() === true, 'should be failure');
  console.log('✓ testFailure');
}

function testMap() {
  const success = Validation.success<string, number>(10);
  const mapped = success.map(x => x * 2);
  assert(mapped.getOrElse(0) === 20, 'should transform success value');

  const failure = Validation.failure<string, number>(['error']);
  const mappedFailure = failure.map(x => x * 2);
  assert(mappedFailure.isFailure() === true, 'should propagate failure');
  console.log('✓ testMap');
}

function testAp() {
  const success = Validation.success<string, number>(10);
  const fn = Validation.success<string, (x: number) => number>(x => x * 2);
  const result = success.ap(fn);
  assert(result.getOrElse(0) === 20, 'should apply function');

  const failure1 = Validation.failure<string, number>(['error1']);
  const failure2 = Validation.failure<string, (x: number) => number>(['error2']);
  const resultFailure = failure1.ap(failure2);
  assert(resultFailure.isFailure() === true, 'should combine failures');
  const errors = resultFailure.getErrors();
  assert(errors.length === 2, 'should accumulate errors');
  assert(errors[0] === 'error2' && errors[1] === 'error1', 'should have both errors');
  console.log('✓ testAp');
}

function testGetOrElse() {
  const success = Validation.success<string, number>(42);
  assert(success.getOrElse(0) === 42, 'should return success value');

  const failure = Validation.failure<string, number>(['error']);
  assert(failure.getOrElse(0) === 0, 'should return default for failure');
  console.log('✓ testGetOrElse');
}

function testGetErrors() {
  const success = Validation.success<string, number>(42);
  assert(success.getErrors().length === 0, 'should return empty errors for success');

  const failure = Validation.failure<string, number>(['error1', 'error2']);
  const errors = failure.getErrors();
  assert(errors.length === 2, 'should return errors');
  assert(errors[0] === 'error1', 'should have first error');
  console.log('✓ testGetErrors');
}

function testFold() {
  const success = Validation.success<string, number>(42);
  const successResult = success.fold(
    errors => `Errors: ${errors.join(', ')}`,
    value => `Value: ${value}`
  );
  assert(successResult === 'Value: 42', 'should apply success function');

  const failure = Validation.failure<string, number>(['error1', 'error2']);
  const failureResult = failure.fold(
    errors => `Errors: ${errors.join(', ')}`,
    value => `Value: ${value}`
  );
  assert(failureResult === 'Errors: error1, error2', 'should apply failure function');
  console.log('✓ testFold');
}

testSuccess();
testFailure();
testMap();
testAp();
testGetOrElse();
testGetErrors();
testFold();

console.log('✅ All tests passed');
