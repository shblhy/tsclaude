import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TwoPointer } from './two_pointer.ts';

describe('TwoPointer.twoSum', () => {
  it('finds pairs summing to target', () => {
    const result = TwoPointer.twoSum([1, 2, 3, 4, 5], 6);
    assert.ok(result.some(r => r.values[0] === 1 && r.values[1] === 5));
    assert.ok(result.some(r => r.values[0] === 2 && r.values[1] === 4));
  });

  it('returns empty for no pairs', () => {
    const result = TwoPointer.twoSum([1, 2, 3], 100);
    assert.equal(result.length, 0);
  });
});

describe('TwoPointer.threeSum', () => {
  it('finds triplets summing to zero', () => {
    const result = TwoPointer.threeSum([-1, 0, 1, 2, -1, -4]);
    assert.ok(result.some(t => t.includes(-1) && t.includes(0) && t.includes(1)));
  });

  it('avoids duplicate triplets', () => {
    const result = TwoPointer.threeSum([-2, 0, 0, 2, 2]);
    assert.equal(result.length, 1);
  });
});

describe('TwoPointer.removeElement', () => {
  it('removes all instances of val', () => {
    const arr = [3, 2, 2, 3];
    const len = TwoPointer.removeElement(arr, 3);
    assert.equal(len, 2);
    assert.deepEqual(arr.slice(0, len), [2, 2]);
  });
});

describe('TwoPointer.isPalindrome', () => {
  it('detects palindrome', () => {
    assert.equal(TwoPointer.isPalindrome('A man, a plan, a canal: Panama'), true);
  });

  it('detects non-palindrome', () => {
    assert.equal(TwoPointer.isPalindrome('race a car'), false);
  });

  it('empty string is palindrome', () => {
    assert.equal(TwoPointer.isPalindrome(''), true);
  });
});
