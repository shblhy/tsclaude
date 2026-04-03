import { Limiter } from './limiter.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testString() {
  assert(Limiter.string('hello world', 5) === 'hello', 'should limit string length');
  assert(Limiter.string('hi', 10) === 'hi', 'should not truncate short string');
  console.log('✓ testString');
}

function testArray() {
  const arr = [1, 2, 3, 4, 5];
  const limited = Limiter.array(arr, 3);
  assert(limited.length === 3 && limited[0] === 1, 'should limit array length');
  console.log('✓ testArray');
}

function testNumber() {
  assert(Limiter.number(5, 0, 10) === 5, 'should keep in range');
  assert(Limiter.number(-5, 0, 10) === 0, 'should clamp to min');
  assert(Limiter.number(15, 0, 10) === 10, 'should clamp to max');
  console.log('✓ testNumber');
}

function testEllipsis() {
  assert(Limiter.ellipsis('hello world', 8) === 'hello...', 'should add ellipsis');
  assert(Limiter.ellipsis('hi', 10) === 'hi', 'should not add ellipsis for short string');
  console.log('✓ testEllipsis');
}

testString();
testArray();
testNumber();
testEllipsis();
console.log('✅ All tests passed');
