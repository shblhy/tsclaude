import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NTT, nttConvolve, nttMod } from "./ntt.js";

describe("NTT", () => {
  it("transforms and inverse transforms correctly", () => {
    const a = [1, 2, 3, 4];
    const ntt = new NTT(nttMod);
    const transformed = ntt.transform([...a], false);
    const recovered = ntt.transform([...transformed], true);
    for (let i = 0; i < a.length; i++) {
      assert.equal(Math.round(recovered[i]), a[i]);
    }
  });

  it("convolves two polynomials", () => {
    // (1 + 2x + 3x^2) * (1 + x) = 1 + 3x + 5x^2 + 3x^3
    const a = [1, 2, 3];
    const b = [1, 1];
    const result = nttConvolve(a, b);
    assert.deepEqual(result.slice(0, 4), [1, 3, 5, 3]);
  });

  it("convolves with single element", () => {
    const a = [3, 1, 4, 1, 5];
    const b = [2];
    const result = nttConvolve(a, b);
    assert.deepEqual(result.slice(0, 5), [6, 2, 8, 2, 10]);
  });

  it("handles polynomial squaring", () => {
    // (1 + x + x^2)^2 = 1 + 2x + 3x^2 + 2x^3 + x^4
    const a = [1, 1, 1];
    const result = nttConvolve(a, a);
    assert.deepEqual(result.slice(0, 5), [1, 2, 3, 2, 1]);
  });

  it("handles empty arrays", () => {
    const result = nttConvolve([], [1, 2]);
    assert.deepEqual(result, []);
  });
});
