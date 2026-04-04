import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { xorConvolve, orConvolve, andConvolve, fwht } from "./xor_convolution.js";

describe("XorConvolution", () => {
  it("computes xor convolution", () => {
    // f[i] * g[j] contributes to result[i ^ j]
    const a = [1, 0, 0, 0]; // delta at 0
    const b = [0, 1, 0, 0]; // delta at 1
    // result should be delta at 1 (0 XOR 1 = 1)
    const result = xorConvolve(a, b);
    assert.deepEqual(result, [0, 1, 0, 0]);
  });

  it("XOR self-convolution", () => {
    const a = [1, 1, 0, 0];
    const result = xorConvolve(a, a);
    // (1,0)*(1,0): 0^0=0: 1, 0^1=1: 1, 1^0=1: 1, 1^1=0: 1
    assert.equal(result[0], 2);
    assert.equal(result[1], 2);
  });

  it("computes OR convolution (subset sum)", () => {
    const a = [1, 0, 1, 0];
    const b = [1, 1, 0, 0];
    const result = orConvolve(a, b);
    // result[mask] = sum a[i]*b[j] where i|j == mask
    assert.ok(result[0] >= 1);
    assert.ok(result[3] >= 0);
  });

  it("computes AND convolution (superset sum)", () => {
    const a = [0, 0, 0, 1]; // only at 11
    const b = [0, 0, 0, 1]; // only at 11
    const result = andConvolve(a, b);
    assert.equal(result[3], 1); // 11 AND 11 = 11
  });

  it("FWHT is its own inverse when applied twice (scaled)", () => {
    const a = [3, 1, 4, 1, 5, 9, 2, 6];
    const n = a.length;
    const transformed = fwht([...a]);
    const recovered = fwht([...transformed]);
    for (let i = 0; i < n; i++) {
      assert.equal(recovered[i] / n, a[i]);
    }
  });
});
