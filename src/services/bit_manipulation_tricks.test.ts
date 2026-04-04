import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { popcount, ctz, clz, lowbit, highbit, isPow2, nextPow2, reverseBits, subsets, swapBits, parity, binaryGCD } from './bit_manipulation_tricks.js';

describe('BitManipulationTricks', () => {
  it('popcount counts set bits', () => {
    assert.equal(popcount(0), 0);
    assert.equal(popcount(7), 3);
    assert.equal(popcount(0xff), 8);
    assert.equal(popcount(0b10110), 3);
  });

  it('ctz counts trailing zeros', () => {
    assert.equal(ctz(8), 3);   // 1000
    assert.equal(ctz(12), 2);  // 1100
    assert.equal(ctz(1), 0);
  });

  it('lowbit isolates rightmost 1', () => {
    assert.equal(lowbit(12), 4);  // 1100 -> 0100
    assert.equal(lowbit(6), 2);   // 110 -> 010
  });

  it('highbit returns highest set bit value', () => {
    assert.equal(highbit(10), 8);  // 1010 -> 1000
    assert.equal(highbit(1), 1);
  });

  it('isPow2 checks power of 2', () => {
    assert.ok(isPow2(1));
    assert.ok(isPow2(16));
    assert.ok(!isPow2(6));
    assert.ok(!isPow2(0));
  });

  it('nextPow2 finds next power of 2', () => {
    assert.equal(nextPow2(1), 1);
    assert.equal(nextPow2(5), 8);
    assert.equal(nextPow2(8), 8);
    assert.equal(nextPow2(9), 16);
  });

  it('reverseBits reverses 32-bit integer', () => {
    assert.equal(reverseBits(1), 2147483648); // 1 -> 0x80000000
    assert.equal(reverseBits(0), 0);
  });

  it('subsets enumerates all subsets', () => {
    const subs = subsets(5); // 101
    assert.ok(subs.includes(0));
    assert.ok(subs.includes(1));
    assert.ok(subs.includes(4));
    assert.ok(subs.includes(5));
    assert.equal(subs.length, 4); // 2^2 = 4 subsets
  });

  it('swapBits swaps two bit positions', () => {
    assert.equal(swapBits(0b0010, 1, 3), 0b1000); // swap bit 1 and 3
  });

  it('parity returns XOR of all bits', () => {
    assert.equal(parity(7), 1);  // 111 -> 1
    assert.equal(parity(3), 0);  // 11 -> 0
  });

  it('binaryGCD computes GCD', () => {
    assert.equal(binaryGCD(48, 18), 6);
    assert.equal(binaryGCD(0, 5), 5);
    assert.equal(binaryGCD(7, 13), 1);
  });
});
