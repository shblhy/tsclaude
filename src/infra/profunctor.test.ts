/**
 * Profunctor 测试
 *
 * 运行: npx tsx src/infra/profunctor.test.ts
 */

import { Profunctor } from './profunctor.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testDimap() {
  const profunctor = Profunctor.function<number, number>();
  const double = (n: number) => n * 2;

  const result = profunctor.dimap(
    double,
    (s: string) => s.length,
    (x: number) => x + 1
  );

  assert(result('hello') === 11, 'should dimap function');
  console.log('✓ testDimap');
}

function testLmap() {
  const profunctor = Profunctor.function<number, number>();
  const double = (n: number) => n * 2;

  const result = profunctor.lmap(double, (s: string) => s.length);

  assert(result('hello') === 10, 'should lmap function');
  console.log('✓ testLmap');
}

function testRmap() {
  const profunctor = Profunctor.function<number, number>();
  const double = (n: number) => n * 2;

  const result = profunctor.rmap(double, (x: number) => x + 1);

  assert(result(5) === 11, 'should rmap function');
  console.log('✓ testRmap');
}

console.log('Running Profunctor tests...\n');
testDimap();
testLmap();
testRmap();
console.log('\n✓ All tests passed');
