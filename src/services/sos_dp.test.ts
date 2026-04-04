import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sosSum, sosMax, countSubsets } from './sos_dp.js';

describe('SosDp', () => {
  it('computes sum over subsets for n=2', () => {
    // a[mask] = sum of f[submask] for all submasks of mask
    const f = [1, 2, 4, 8]; // indices 0,1,2,3
    const result = sosSum(f, 2);
    // mask=3 (11) has subsets {0,1,2,3} => sum=15
    assert.equal(result[3], 15);
    // mask=1 (01) has subsets {0,1} => sum=3
    assert.equal(result[1], 3);
    // mask=0 has only subset {0} => sum=1
    assert.equal(result[0], 1);
  });

  it('computes max over subsets', () => {
    const f = [1, 5, 3, 2];
    const result = sosMax(f, 2);
    assert.equal(result[3], 5); // max of [1,5,3,2]
    assert.equal(result[1], 5); // max of [1,5]
  });

  it('counts non-zero subsets', () => {
    const f = [0, 1, 0, 1]; // only indices 1 and 3 are non-zero
    const counts = countSubsets(f, 2);
    assert.equal(counts[3], 2); // subsets with value: 1,3
    assert.equal(counts[2], 0); // mask=2 (10): subsets {0,2}, both zero
  });

  it('works for n=3', () => {
    const f = new Array(8).fill(0);
    f[0] = 1; f[3] = 2; f[5] = 4; f[7] = 8;
    const result = sosSum(f, 3);
    assert.equal(result[7], 15); // all bits set includes all submasks
  });

  it('handles all zeros', () => {
    const f = [0, 0, 0, 0];
    const result = sosSum(f, 2);
    assert.ok(result.every(v => v === 0));
  });
});
