/**
 * Option 测试
 *
 * 运行: npx tsx src/infra/option.test.ts
 */

import { Option } from './option.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testSome() {
  const option = Option.some(42);
  assert(option.isSome() === true, 'should be some');
  assert(option.isNone() === false, 'should not be none');
  console.log('✓ testSome');
}

function testNone() {
  const option = Option.none<number>();
  assert(option.isSome() === false, 'should not be some');
  assert(option.isNone() === true, 'should be none');
  console.log('✓ testNone');
}

function testMap() {
  const some = Option.some(10);
  const mapped = some.map(x => x * 2);
  assert(mapped.getOrElse(0) === 20, 'should transform some value');

  const none = Option.none<number>();
  const mappedNone = none.map(x => x * 2);
  assert(mappedNone.isNone() === true, 'should not transform none');

  console.log('✓ testMap');
}

function testFlatMap() {
  const some = Option.some(10);
  const result = some.flatMap(x => Option.some(x * 2));
  assert(result.getOrElse(0) === 20, 'should chain some values');

  const none = Option.none<number>();
  const resultNone = none.flatMap(x => Option.some(x * 2));
  assert(resultNone.isNone() === true, 'should propagate none');

  console.log('✓ testFlatMap');
}

function testGetOrElse() {
  const some = Option.some(42);
  assert(some.getOrElse(0) === 42, 'should return some value');

  const none = Option.none<number>();
  assert(none.getOrElse(0) === 0, 'should return default for none');

  console.log('✓ testGetOrElse');
}

function testFilter() {
  const some = Option.some(10);
  const filtered = some.filter(x => x > 5);
  assert(filtered.isSome() === true, 'should keep value when predicate true');

  const filteredOut = some.filter(x => x > 20);
  assert(filteredOut.isNone() === true, 'should filter out when predicate false');

  console.log('✓ testFilter');
}

function testOrElse() {
  const some = Option.some(42);
  const result = some.orElse(() => Option.some(0));
  assert(result.getOrElse(-1) === 42, 'should return original some');

  const none = Option.none<number>();
  const resultNone = none.orElse(() => Option.some(99));
  assert(resultNone.getOrElse(0) === 99, 'should return alternative');

  console.log('✓ testOrElse');
}

testSome();
testNone();
testMap();
testFlatMap();
testGetOrElse();
testFilter();
testOrElse();

console.log('✅ All tests passed');
