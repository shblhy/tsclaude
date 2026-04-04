import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fft, ifft, polynomialMultiply } from "./fast_fourier_transform.js";

describe("FastFourierTransform", () => {
  it("multiplies polynomials correctly", () => {
    // (1 + 2x) * (3 + 4x) = 3 + 10x + 8x^2
    const result = polynomialMultiply([1, 2], [3, 4]);
    assert.equal(result[0], 3);
    assert.equal(result[1], 10);
    assert.equal(result[2], 8);
  });

  it("multiplies by zero polynomial", () => {
    const result = polynomialMultiply([1, 2, 3], [0]);
    assert.ok(result.every(v => Math.abs(v) < 1e-9));
  });

  it("multiplies constant polynomials", () => {
    // 5 * 7 = 35
    const result = polynomialMultiply([5], [7]);
    assert.ok(Math.abs(result[0] - 35) < 1e-6);
  });

  it("large polynomial multiplication", () => {
    // (1 + x + x^2) * (1 + x) = 1 + 2x + 2x^2 + x^3
    const result = polynomialMultiply([1, 1, 1], [1, 1]);
    assert.ok(Math.abs(result[0] - 1) < 1e-6);
    assert.ok(Math.abs(result[1] - 2) < 1e-6);
    assert.ok(Math.abs(result[2] - 2) < 1e-6);
    assert.ok(Math.abs(result[3] - 1) < 1e-6);
  });
});
