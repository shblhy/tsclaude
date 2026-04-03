import { Normalizer } from './normalizer.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function arraysClose(a: number[], b: number[], epsilon = 0.001): boolean {
  return a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < epsilon);
}

function testToRange() {
  const result = Normalizer.toRange([1, 2, 3, 4, 5]);
  assert(arraysClose(result, [0, 0.25, 0.5, 0.75, 1]), 'should normalize to [0,1]');
  console.log('✓ testToRange');
}

function testString() {
  assert(Normalizer.string('  Hello   World  ') === 'hello world', 'should normalize string');
  console.log('✓ testString');
}

function testWhitespace() {
  assert(Normalizer.whitespace('  a   b   c  ') === 'a b c', 'should normalize whitespace');
  console.log('✓ testWhitespace');
}

function testEmail() {
  assert(Normalizer.email('  Test@Example.COM  ') === 'test@example.com', 'should normalize email');
  console.log('✓ testEmail');
}

function testPhone() {
  assert(Normalizer.phone('(123) 456-7890') === '1234567890', 'should normalize phone');
  console.log('✓ testPhone');
}

testToRange();
testString();
testWhitespace();
testEmail();
testPhone();
console.log('✅ All tests passed');
