import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fwht, xorConvolution, andConvolution, orConvolution } from './fast_walsh_hadamard.js';

describe('FastWalshHadamard', () => {
  it('FWHT transform and inverse is identity', () => {
    const a = [1, 2, 3, 4];
    const orig = [...a];
    fwht(a);
    fwht(a, true);
    for (let i = 0; i < a.length; i++) {
      assert.ok(Math.abs(a[i] - orig[i]) < 1e-9, `Mismatch at ${i}: ${a[i]} vs ${orig[i]}`);
    }
  });

  it('XOR convolution of [1,0,0,0] with any = same', () => {
    const b = [1, 2, 3, 4];
    const result = xorConvolution([1, 0, 0, 0], b);
    assert.deepEqual(result, b);
  });

  it('XOR convolution is commutative', () => {
    const a = [1, 2, 0, 1];
    const b = [0, 1, 1, 0];
    const ab = xorConvolution(a, b);
    const ba = xorConvolution(b, a);
    assert.deepEqual(ab, ba);
  });

  it('XOR convolution correct example', () => {
    // a=[1,0,0,0], b=[0,1,0,0] => c[1]=1 (1 XOR 0 = 1, count=1)
    const result = xorConvolution([1, 0, 0, 0], [0, 1, 0, 0]);
    assert.equal(result[1], 1);
    assert.equal(result[0], 0);
  });

  it('AND convolution correct example', () => {
    // a=[1,1,0,0], b=[1,0,1,0]
    // c[0]: i AND j = 0 => (0,0),(0,1),(0,2),(0,3),(1,2) not exhaustive
    const a = [1, 0, 0, 0];
    const b = [0, 1, 0, 0];
    const result = andConvolution(a, b);
    // 0 AND 1 = 0, so c[0] += a[0]*b[1] = 1
    assert.equal(result[0], 1);
  });

  it('OR convolution correct example', () => {
    // a=[1,0,0,0], b=[0,1,0,0] => 0 OR 1 = 1
    const result = orConvolution([1, 0, 0, 0], [0, 1, 0, 0]);
    assert.equal(result[1], 1);
  });
});
