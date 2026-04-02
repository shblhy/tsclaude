/**
 * Either 测试
 *
 * 运行: npx tsx src/infra/either.test.ts
 */

import { Either } from './either.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testLeft() {
  const either = Either.left<string, number>('error');
  assert(either.isLeft() === true, 'should be left');
  assert(either.isRight() === false, 'should not be right');
  console.log('✓ testLeft');
}

function testRight() {
  const either = Either.right<string, number>(42);
  assert(either.isLeft() === false, 'should not be left');
  assert(either.isRight() === true, 'should be right');
  console.log('✓ testRight');
}

function testMap() {
  const right = Either.right<string, number>(10);
  const mapped = right.map(x => x * 2);
  assert(mapped.getOrElse(0) === 20, 'should transform right value');

  const left = Either.left<string, number>('error');
  const mappedLeft = left.map(x => x * 2);
  assert(mappedLeft.isLeft() === true, 'should not transform left value');

  console.log('✓ testMap');
}

function testFlatMap() {
  const right = Either.right<string, number>(10);
  const result = right.flatMap(x => Either.right(x * 2));
  assert(result.getOrElse(0) === 20, 'should chain right values');

  const left = Either.left<string, number>('error');
  const resultLeft = left.flatMap(x => Either.right(x * 2));
  assert(resultLeft.isLeft() === true, 'should propagate left value');

  console.log('✓ testFlatMap');
}

function testGetOrElse() {
  const right = Either.right<string, number>(42);
  assert(right.getOrElse(0) === 42, 'should return right value');

  const left = Either.left<string, number>('error');
  assert(left.getOrElse(0) === 0, 'should return default for left');

  console.log('✓ testGetOrElse');
}

function testFold() {
  const left = Either.left<string, number>('error');
  const leftResult = left.fold(
    l => `Error: ${l}`,
    r => `Value: ${r}`
  );
  assert(leftResult === 'Error: error', 'should apply left function');

  const right = Either.right<string, number>(42);
  const rightResult = right.fold(
    l => `Error: ${l}`,
    r => `Value: ${r}`
  );
  assert(rightResult === 'Value: 42', 'should apply right function');

  console.log('✓ testFold');
}

testLeft();
testRight();
testMap();
testFlatMap();
testGetOrElse();
testFold();

console.log('✅ All tests passed');
