/**
 * Try 测试
 *
 * 运行: npx tsx src/infra/try.test.ts
 */

import { Try } from './try.js';
import { Option } from './option.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testOfSuccess() {
  const t = Try.of(() => 42);
  assert(t.isSuccess() === true, 'should be success');
  assert(t.isFailure() === false, 'should not be failure');
  assert(t.get() === 42, 'should get value');
  console.log('✓ testOfSuccess');
}

function testOfFailure() {
  const t = Try.of(() => {
    throw new Error('test error');
  });
  assert(t.isSuccess() === false, 'should not be success');
  assert(t.isFailure() === true, 'should be failure');
  console.log('✓ testOfFailure');
}

function testGet() {
  const success = Try.of(() => 42);
  assert(success.get() === 42, 'should get value from success');

  const failure = Try.of(() => {
    throw new Error('test');
  });

  let threw = false;
  try {
    failure.get();
  } catch {
    threw = true;
  }
  assert(threw === true, 'should throw on failure');
  console.log('✓ testGet');
}

function testGetOrElse() {
  const success = Try.of(() => 42);
  assert(success.getOrElse(0) === 42, 'should return value on success');

  const failure = Try.of(() => {
    throw new Error('test');
  });
  assert(failure.getOrElse(0) === 0, 'should return default on failure');
  console.log('✓ testGetOrElse');
}

function testMap() {
  const success = Try.of(() => 10);
  const mapped = success.map(x => x * 2);
  assert(mapped.get() === 20, 'should transform success value');

  const failure = Try.of(() => {
    throw new Error('test');
  });
  const mappedFailure = failure.map(x => x * 2);
  assert(mappedFailure.isFailure() === true, 'should propagate failure');
  console.log('✓ testMap');
}

function testFlatMap() {
  const success = Try.of(() => 10);
  const result = success.flatMap(x => Try.of(() => x * 2));
  assert(result.get() === 20, 'should chain success values');

  const failure = Try.of(() => {
    throw new Error('test');
  });
  const resultFailure = failure.flatMap(x => Try.of(() => x * 2));
  assert(resultFailure.isFailure() === true, 'should propagate failure');
  console.log('✓ testFlatMap');
}

function testRecover() {
  const success = Try.of(() => 42);
  const recovered = success.recover(() => 0);
  assert(recovered.get() === 42, 'should not recover on success');

  const failure = Try.of(() => {
    throw new Error('test');
  });
  const recoveredFailure = failure.recover(() => 99);
  assert(recoveredFailure.get() === 99, 'should recover from failure');
  console.log('✓ testRecover');
}

function testToOption() {
  const success = Try.of(() => 42);
  const option = success.toOption();
  assert(option.isSome() === true, 'should convert success to Some');
  assert(option.getOrElse(0) === 42, 'should have correct value');

  const failure = Try.of(() => {
    throw new Error('test');
  });
  const optionFailure = failure.toOption();
  assert(optionFailure.isNone() === true, 'should convert failure to None');
  console.log('✓ testToOption');
}

testOfSuccess();
testOfFailure();
testGet();
testGetOrElse();
testMap();
testFlatMap();
testRecover();
testToOption();

console.log('✅ All tests passed');
