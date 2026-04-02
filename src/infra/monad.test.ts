/**
 * Monad 测试
 *
 * 运行: npx tsx src/infra/monad.test.ts
 */

import { Monad } from './monad.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testOf() {
  const m = Monad.of(42);
  assert(m.value() === 42, 'should create monad with value');
  console.log('✓ testOf');
}

function testValue() {
  const m = new Monad(100);
  assert(m.value() === 100, 'should return wrapped value');
  console.log('✓ testValue');
}

function testMap() {
  const m = Monad.of(10);
  const mapped = m.map(x => x * 2);
  assert(mapped.value() === 20, 'should transform value');
  console.log('✓ testMap');
}

function testFlatMap() {
  const m = Monad.of(10);
  const result = m.flatMap(x => Monad.of(x * 2));
  assert(result.value() === 20, 'should flatten nested monad');
  console.log('✓ testFlatMap');
}

function testAp() {
  const m = Monad.of(10);
  const fn = Monad.of((x: number) => x * 2);
  const result = m.ap(fn);
  assert(result.value() === 20, 'should apply wrapped function');
  console.log('✓ testAp');
}

function testJoin() {
  const nested = Monad.of(Monad.of(42));
  const joined = nested.join();
  assert(joined.value() === 42, 'should flatten nested monad');
  console.log('✓ testJoin');
}

testOf();
testValue();
testMap();
testFlatMap();
testAp();
testJoin();

console.log('✅ All tests passed');
