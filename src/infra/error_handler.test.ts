/**
 * ErrorHandler 测试
 *
 * 运行: npx tsx src/infra/error_handler.test.ts
 */

import { ErrorHandler } from './error_handler.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testWrap() {
  const fn = (x: number) => {
    if (x < 0) throw new Error('negative');
    return x * 2;
  };

  const wrapped = ErrorHandler.wrap(fn);
  assert(wrapped(5) === 10, 'should return value on success');
  assert(wrapped(-1) === null, 'should return null on error');

  console.log('✓ testWrap');
}

function testWrapAsync() {
  const fn = async (x: number) => {
    if (x < 0) throw new Error('negative');
    return x * 2;
  };

  const wrapped = ErrorHandler.wrapAsync(fn);

  wrapped(5).then(result => {
    assert(result === 10, 'should return value on success');
  });

  wrapped(-1).then(result => {
    assert(result === null, 'should return null on error');
  });

  console.log('✓ testWrapAsync');
}

function testWithDefault() {
  const fn = (x: number) => {
    if (x < 0) throw new Error('negative');
    return x * 2;
  };

  const wrapped = ErrorHandler.withDefault(fn, 0);
  assert(wrapped(5) === 10, 'should return value on success');
  assert(wrapped(-1) === 0, 'should return default on error');

  console.log('✓ testWithDefault');
}

function testWithCallback() {
  let errorCaught = false;
  const fn = (x: number) => {
    if (x < 0) throw new Error('negative');
    return x * 2;
  };

  const wrapped = ErrorHandler.withCallback(fn, (err) => {
    errorCaught = true;
  });

  assert(wrapped(5) === 10, 'should return value on success');
  wrapped(-1);
  assert(errorCaught === true, 'should call callback on error');

  console.log('✓ testWithCallback');
}

function testIsType() {
  const err = new TypeError('test');
  assert(ErrorHandler.isType(err, TypeError) === true, 'should match type');
  assert(ErrorHandler.isType(err, RangeError) === false, 'should not match wrong type');

  console.log('✓ testIsType');
}

function testFormat() {
  const err = new Error('test message');
  const formatted = ErrorHandler.format(err);
  assert(formatted === 'Error: test message', 'should format error');

  console.log('✓ testFormat');
}

testWrap();
testWrapAsync();
testWithDefault();
testWithCallback();
testIsType();
testFormat();

console.log('✅ All tests passed');
