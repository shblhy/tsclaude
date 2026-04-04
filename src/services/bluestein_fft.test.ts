import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bluesteinFFT, bluesteinIFFT } from "./bluestein_fft.js";

function approxEqual(a: number, b: number, eps = 1e-6): boolean {
  return Math.abs(a - b) < eps;
}

describe("bluesteinFFT", () => {
  it("transforms single element", () => {
    const result = bluesteinFFT([{ re: 3, im: 0 }]);
    assert.ok(approxEqual(result[0].re, 3));
    assert.ok(approxEqual(result[0].im, 0));
  });

  it("handles N=3 (non-power-of-2)", () => {
    // DFT of [1, 0, 0] = [1, 1, 1]
    const input = [{ re: 1, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }];
    const result = bluesteinFFT(input);
    assert.ok(approxEqual(result[0].re, 1));
    assert.ok(approxEqual(result[1].re, 1));
    assert.ok(approxEqual(result[2].re, 1));
  });

  it("handles N=5 DFT correctness", () => {
    // DFT of [1,1,1,1,1] = [5,0,0,0,0]
    const input = Array(5).fill(null).map(() => ({ re: 1, im: 0 }));
    const result = bluesteinFFT(input);
    assert.ok(approxEqual(result[0].re, 5));
    for (let k = 1; k < 5; k++) {
      assert.ok(approxEqual(result[k].re, 0, 1e-5));
      assert.ok(approxEqual(result[k].im, 0, 1e-5));
    }
  });

  it("roundtrip IFFT recovers original", () => {
    const input = [
      { re: 1, im: 0 }, { re: 2, im: 0 }, { re: 3, im: 0 },
      { re: 4, im: 0 }, { re: 5, im: 0 }, { re: 6, im: 0 },
    ];
    const freq = bluesteinFFT(input);
    const recovered = bluesteinIFFT(freq);
    for (let i = 0; i < input.length; i++) {
      assert.ok(approxEqual(recovered[i].re, input[i].re, 1e-5));
      assert.ok(approxEqual(recovered[i].im, input[i].im, 1e-5));
    }
  });

  it("handles N=7 (prime length)", () => {
    const input = Array(7).fill(null).map((_, i) => ({ re: i + 1, im: 0 }));
    const freq = bluesteinFFT(input);
    const recovered = bluesteinIFFT(freq);
    for (let i = 0; i < 7; i++) {
      assert.ok(approxEqual(recovered[i].re, i + 1, 1e-5));
    }
  });
});
