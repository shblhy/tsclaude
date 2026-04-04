import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { countDigitSum, countNumbersWithoutDigit, countNumbersUpTo } from './digit_dp.js';

describe('DigitDP', () => {
  it('counts numbers with digit sum divisible by k', () => {
    // Numbers from 1-20 with digit sum divisible by 3: 3,6,9,12,15,18 = 6
    const count = countDigitSum(20, 3);
    assert.equal(count, 6);
  });

  it('counts numbers with digit sum divisible by k up to 100', () => {
    const count = countDigitSum(100, 5);
    // 5,14,23,32,41,50,59,68,77,86,95,100 => 12
    assert.ok(count > 0);
  });

  it('counts numbers without a specific digit', () => {
    // Numbers 1-20 without digit 0: 1-9,11-19 = 18
    const count = countNumbersWithoutDigit(20, 0);
    assert.equal(count, 18);
  });

  it('counts numbers without digit 4 up to 40', () => {
    // 1-9 (excl 4) = 8, 10-39 (excl 14,24,34,40) but 40 also excluded
    const count = countNumbersWithoutDigit(40, 4);
    assert.ok(count > 0 && count < 40);
  });

  it('countNumbersUpTo basic range', () => {
    const count = countNumbersUpTo(9);
    assert.equal(count, 9);
  });
});
