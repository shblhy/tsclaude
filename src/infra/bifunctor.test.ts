/**
 * Bifunctor 测试
 *
 * 运行: npx tsx src/infra/bifunctor.test.ts
 */

import { Bifunctor } from './bifunctor.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testBimap() {
  const bifunctor = Bifunctor.either<string, number>();
  const left = bifunctor.bimap(
    { tag: 'left', value: 'error' },
    s => s.toUpperCase(),
    n => n * 2
  );
  assert(left.tag === 'left' && left.value === 'ERROR', 'should map left');

  const right = bifunctor.bimap(
    { tag: 'right', value: 5 },
    s => s.toUpperCase(),
    n => n * 2
  );
  assert(right.tag === 'right' && right.value === 10, 'should map right');
  console.log('✓ testBimap');
}

function testMapLeft() {
  const bifunctor = Bifunctor.either<string, number>();
  const result = bifunctor.mapLeft(
    { tag: 'left', value: 'error' },
    s => s.toUpperCase()
  );
  assert(result.tag === 'left' && result.value === 'ERROR', 'should map left only');
  console.log('✓ testMapLeft');
}

function testMapRight() {
  const bifunctor = Bifunctor.either<string, number>();
  const result = bifunctor.mapRight(
    { tag: 'right', value: 5 },
    n => n * 2
  );
  assert(result.tag === 'right' && result.value === 10, 'should map right only');
  console.log('✓ testMapRight');
}

console.log('Running Bifunctor tests...\n');
testBimap();
testMapLeft();
testMapRight();
console.log('\n✓ All tests passed');
