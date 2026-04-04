import { strict as assert } from 'assert';
import { test } from 'node:test';
import {
  lowestSetBit, highestSetBit, countTrailingZeros,
  reverseBits, isPowerOfTwo, nextPowerOfTwo, popcount
} from './bitset_operations.ts';

test('lowestSetBit', () => {
  assert.equal(lowestSetBit(12), 4); // 1100 -> 0100
  assert.equal(lowestSetBit(6), 2); // 110 -> 010
});

test('highestSetBit', () => {
  assert.equal(highestSetBit(12), 8); // 1100 -> 1000
  assert.equal(highestSetBit(7), 4); // 111 -> 100
});

test('countTrailingZeros', () => {
  assert.equal(countTrailingZeros(8), 3);
  assert.equal(countTrailingZeros(1), 0);
});

test('isPowerOfTwo', () => {
  assert.equal(isPowerOfTwo(8), true);
  assert.equal(isPowerOfTwo(6), false);
  assert.equal(isPowerOfTwo(1), true);
});

test('nextPowerOfTwo', () => {
  assert.equal(nextPowerOfTwo(5), 8);
  assert.equal(nextPowerOfTwo(8), 8);
  assert.equal(nextPowerOfTwo(0), 1);
});

test('popcount', () => {
  assert.equal(popcount(7), 3); // 111
  assert.equal(popcount(255), 8);
  assert.equal(popcount(0), 0);
});
