import { BitManipulation } from './bit_manipulation.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testSetBit() {
  assert(BitManipulation.setBit(0b1010, 0) === 0b1011, 'should set bit at position 0');
  console.log('✓ testSetBit');
}

function testClearBit() {
  assert(BitManipulation.clearBit(0b1011, 0) === 0b1010, 'should clear bit at position 0');
  console.log('✓ testClearBit');
}

function testToggleBit() {
  assert(BitManipulation.toggleBit(0b1010, 0) === 0b1011, 'should toggle bit');
  assert(BitManipulation.toggleBit(0b1011, 0) === 0b1010, 'should toggle bit back');
  console.log('✓ testToggleBit');
}

function testCountSetBits() {
  assert(BitManipulation.countSetBits(0b1011) === 3, 'should count 3 set bits');
  console.log('✓ testCountSetBits');
}

function testIsPowerOfTwo() {
  assert(BitManipulation.isPowerOfTwo(8) === true, '8 is power of 2');
  assert(BitManipulation.isPowerOfTwo(6) === false, '6 is not power of 2');
  console.log('✓ testIsPowerOfTwo');
}

testSetBit();
testClearBit();
testToggleBit();
testCountSetBits();
testIsPowerOfTwo();
console.log('✅ All tests passed');
