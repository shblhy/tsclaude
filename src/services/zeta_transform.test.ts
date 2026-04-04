import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { zetaTransform, mobiusTransform, subsetSum } from "./zeta_transform.js";

describe("zetaTransform", () => {
  it("should compute subset sum transform", () => {
    // a = [0, 1, 1, 0, 1, 0, 0, 0] (n=3 bits: values at subsets of {0,1,2})
    // zetaTransform[mask] = sum of a[subset] for all subset ⊆ mask
    const a = [0, 1, 1, 0, 1, 0, 0, 0];
    const z = zetaTransform(a.slice());
    assert.equal(z[0], 0); // subset of {} = just a[0]=0
    assert.equal(z[1], 1); // subsets of {0} = a[0]+a[1] = 0+1
    assert.equal(z[2], 1); // subsets of {1} = a[0]+a[2] = 0+1
    assert.equal(z[3], 2); // subsets of {0,1} = a[0]+a[1]+a[2]+a[3] = 0+1+1+0
    assert.equal(z[7], 3); // all subsets = 0+1+1+0+1+0+0+0
  });

  it("should invert via mobius transform", () => {
    const a = [0, 1, 2, 3, 4, 5, 6, 7];
    const z = zetaTransform(a.slice());
    const recovered = mobiusTransform(z.slice());
    for (let i = 0; i < a.length; i++) {
      assert.equal(recovered[i], a[i], `index ${i}`);
    }
  });

  it("subsetSum should compute OR convolution", () => {
    // f[mask] = sum of a[s]*b[mask^s] for all s subset mask
    const a = [0, 1, 0, 0];
    const b = [0, 0, 1, 0];
    const c = subsetSum(a, b);
    // Only non-zero: a[01]*b[10] = 1 contributes to c[11]
    assert.equal(c[0b11], 1);
    assert.equal(c[0b01], 0);
    assert.equal(c[0b10], 0);
  });

  it("should handle size-1 array (single bit)", () => {
    const a = [3, 5];
    const z = zetaTransform(a.slice());
    assert.equal(z[0], 3);
    assert.equal(z[1], 8); // 3+5
    const rec = mobiusTransform(z.slice());
    assert.deepEqual(rec, a);
  });

  it("should handle all-zero array", () => {
    const a = [0, 0, 0, 0];
    const z = zetaTransform(a.slice());
    assert.deepEqual(z, [0, 0, 0, 0]);
  });
});
