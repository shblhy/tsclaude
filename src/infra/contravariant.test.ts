/**
 * Contravariant 测试
 *
 * 运行: npx tsx src/infra/contravariant.test.ts
 */

import { Contravariant } from './contravariant.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

type Predicate<A> = (a: A) => boolean;

function testContramap() {
  const contravariant = Contravariant.predicate<number>();
  const isEven: Predicate<number> = n => n % 2 === 0;
  const stringLengthIsEven = contravariant.contramap(isEven, (s: string) => s.length);

  assert(stringLengthIsEven('ab') === true, 'should contramap predicate');
  assert(stringLengthIsEven('abc') === false, 'should contramap predicate');
  console.log('✓ testContramap');
}

type Comparator<A> = (a: A, b: A) => number;

function testContramapComparator() {
  const contravariant = Contravariant.comparator<number>();
  const numCompare: Comparator<number> = (a, b) => a - b;
  const stringLengthCompare = contravariant.contramap(numCompare, (s: string) => s.length);

  assert(stringLengthCompare('a', 'bb') < 0, 'should compare by length');
  assert(stringLengthCompare('aaa', 'bb') > 0, 'should compare by length');
  console.log('✓ testContramapComparator');
}

console.log('Running Contravariant tests...\n');
testContramap();
testContramapComparator();
console.log('\n✓ All tests passed');
