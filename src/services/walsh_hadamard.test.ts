import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WalshHadamard } from "./walsh_hadamard.js";

describe("WalshHadamard", () => {
  it("transforms [1,0,1,0]", () => {
    const wh = new WalshHadamard();
    const result = wh.transform([1, 0, 1, 0]);
    assert.deepEqual(result, [2, 0, 2, 0]);
  });

  it("inverse transform recovers original", () => {
    const wh = new WalshHadamard();
    const arr = [1, 2, 3, 4];
    const transformed = wh.transform([...arr]);
    const recovered = wh.inverseTransform(transformed);
    for (let i = 0; i < arr.length; i++) {
      assert.ok(Math.abs(recovered[i] - arr[i]) < 1e-9);
    }
  });

  it("XOR convolution using WHT", () => {
    const wh = new WalshHadamard();
    const a = [1, 2, 3, 4];
    const b = [4, 3, 2, 1];
    const conv = wh.xorConvolution(a, b);
    assert.equal(conv.length, 4);
    // Verify: result[0] = sum of a[i]*b[i^0] = sum a[i]*b[i] = 4+6+6+4 = 20
    assert.equal(conv[0], 20);
  });

  it("handles single element", () => {
    const wh = new WalshHadamard();
    assert.deepEqual(wh.transform([5]), [5]);
  });

  it("transform of all-ones is [n, 0, 0, ...]", () => {
    const wh = new WalshHadamard();
    const result = wh.transform([1, 1, 1, 1]);
    assert.equal(result[0], 4);
    assert.equal(result[1], 0);
    assert.equal(result[2], 0);
    assert.equal(result[3], 0);
  });
});
