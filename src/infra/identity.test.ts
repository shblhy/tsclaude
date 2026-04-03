import { Identity } from './identity.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testOf() {
  const id = Identity.of(42);
  assert(id.value() === 42, 'should create Identity with value');
  console.log('✓ testOf');
}

function testMap() {
  const id = Identity.of(5);
  const result = id.map(x => x * 2);
  assert(result.value() === 10, 'should map value');
  console.log('✓ testMap');
}

function testFlatMap() {
  const id = Identity.of(5);
  const result = id.flatMap(x => Identity.of(x * 2));
  assert(result.value() === 10, 'should flatMap value');
  console.log('✓ testFlatMap');
}

function testAp() {
  const id = Identity.of(5);
  const fn = Identity.of((x: number) => x * 2);
  const result = id.ap(fn);
  assert(result.value() === 10, 'should apply function');
  console.log('✓ testAp');
}

testOf();
testMap();
testFlatMap();
testAp();
console.log('✅ All tests passed');
