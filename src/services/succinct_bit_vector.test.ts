import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SuccinctBitVector } from './succinct_bit_vector.js';

describe('SuccinctBitVector', () => {
  it('get returns correct bits', () => {
    const bv = new SuccinctBitVector([true, false, true, true, false]);
    assert.ok(bv.get(0));
    assert.ok(!bv.get(1));
    assert.ok(bv.get(2));
    assert.ok(bv.get(3));
    assert.ok(!bv.get(4));
  });

  it('popcount counts total 1-bits', () => {
    const bv = new SuccinctBitVector([1, 0, 1, 1, 0, 1]);
    assert.equal(bv.popcount, 4);
  });

  it('rank1 counts 1-bits before position', () => {
    const bv = new SuccinctBitVector([1, 0, 1, 1, 0, 1]);
    assert.equal(bv.rank1(0), 0);
    assert.equal(bv.rank1(1), 1);
    assert.equal(bv.rank1(3), 2);
    assert.equal(bv.rank1(6), 4);
  });

  it('rank0 counts 0-bits before position', () => {
    const bv = new SuccinctBitVector([1, 0, 1, 1, 0, 1]);
    assert.equal(bv.rank0(2), 1); // one 0 in [0,2)
  });

  it('select1 finds position of k-th 1-bit', () => {
    const bv = new SuccinctBitVector([1, 0, 1, 1, 0, 1]);
    assert.equal(bv.select1(1), 0);
    assert.equal(bv.select1(2), 2);
    assert.equal(bv.select1(3), 3);
    assert.equal(bv.select1(4), 5);
  });

  it('handles large bit vector (> 32 bits)', () => {
    const bits = new Array(100).fill(false);
    bits[0] = bits[10] = bits[50] = bits[99] = true;
    const bv = new SuccinctBitVector(bits);
    assert.equal(bv.popcount, 4);
    assert.equal(bv.rank1(51), 3);
    assert.equal(bv.select1(4), 99);
  });

  it('rank1 + rank0 = position', () => {
    const bits = Array.from({ length: 20 }, (_, i) => i % 3 === 0);
    const bv = new SuccinctBitVector(bits);
    for (let i = 0; i <= 20; i++) {
      assert.equal(bv.rank1(i) + bv.rank0(i), i);
    }
  });
});
