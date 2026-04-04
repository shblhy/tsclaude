import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { binaryToGray, grayToBinary, grayCodeSequence, kthGrayCode, changedBit, isValidGrayCode } from './gray_code.js';

describe('GrayCode', () => {
  it('binaryToGray converts correctly', () => {
    assert.equal(binaryToGray(0), 0);
    assert.equal(binaryToGray(1), 1);
    assert.equal(binaryToGray(2), 3);
    assert.equal(binaryToGray(3), 2);
    assert.equal(binaryToGray(4), 6);
  });

  it('grayToBinary is inverse of binaryToGray', () => {
    for (let i = 0; i < 16; i++) {
      assert.equal(grayToBinary(binaryToGray(i)), i);
    }
  });

  it('grayCodeSequence generates 2^n codes', () => {
    const seq = grayCodeSequence(3);
    assert.equal(seq.length, 8);
    assert.deepEqual(seq, [0, 1, 3, 2, 6, 7, 5, 4]);
  });

  it('grayCodeSequence is valid (consecutive differ by 1 bit)', () => {
    const seq = grayCodeSequence(4);
    assert.ok(isValidGrayCode(seq));
  });

  it('kthGrayCode matches sequence', () => {
    const seq = grayCodeSequence(3);
    for (let k = 0; k < 8; k++) {
      assert.equal(kthGrayCode(k), seq[k]);
    }
  });

  it('changedBit identifies which bit changes', () => {
    // gray(0)=000, gray(1)=001, bit 0 changes
    assert.equal(changedBit(1), 0);
    // gray(1)=001, gray(2)=011, bit 1 changes
    assert.equal(changedBit(2), 1);
  });

  it('all 3-bit Gray codes are unique', () => {
    const seq = grayCodeSequence(3);
    assert.equal(new Set(seq).size, 8);
  });
});
