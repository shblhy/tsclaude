/**
 * Comonad 测试
 *
 * 运行: npx tsx src/infra/comonad.test.ts
 */

import { Comonad } from './comonad.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

type Store<S, A> = { state: S; get: (s: S) => A };

function testExtract() {
  const comonad = Comonad.store<number, string>();
  const store: Store<number, string> = {
    state: 5,
    get: (n) => `value: ${n}`
  };
  const result = comonad.extract(store);
  assert(result === 'value: 5', 'should extract value');
  console.log('✓ testExtract');
}

function testExtend() {
  const comonad = Comonad.store<number, string>();
  const store: Store<number, string> = {
    state: 5,
    get: (n) => `value: ${n}`
  };
  const result = comonad.extend(store, (s) => s.get(s.state + 1));
  assert(result.get(result.state) === 'value: 6', 'should extend comonad');
  console.log('✓ testExtend');
}

function testDuplicate() {
  const comonad = Comonad.store<number, string>();
  const store: Store<number, string> = {
    state: 5,
    get: (n) => `value: ${n}`
  };
  const result = comonad.duplicate(store);
  assert(result.get(result.state).get(result.state) === 'value: 5', 'should duplicate comonad');
  console.log('✓ testDuplicate');
}

console.log('Running Comonad tests...\n');
testExtract();
testExtend();
testDuplicate();
console.log('\n✓ All tests passed');
