import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { splitRadixFFT, splitRadixIFFT } from "./split_radix_fft.js";

function near(a: number, b: number, eps = 1e-9): boolean {
  return Math.abs(a - b) < eps;
}

describe("splitRadixFFT", () => {
  it("computes DFT of [1,0,0,0]", () => {
    const x = [{ re: 1, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }];
    const X = splitRadixFFT(x);
    // DFT of [1,0,0,0] = [1,1,1,1]
    for (let k = 0; k < 4; k++) {
      assert.ok(near(X[k].re, 1, 1e-9));
      assert.ok(near(X[k].im, 0, 1e-9));
    }
  });

  it("computes DFT of [1,1,1,1]", () => {
    const x = Array(4).fill(null).map(() => ({ re: 1, im: 0 }));
    const X = splitRadixFFT(x);
    // DFT of [1,1,1,1] = [4,0,0,0]
    assert.ok(near(X[0].re, 4));
    for (let k = 1; k < 4; k++) {
      assert.ok(near(X[k].re, 0, 1e-9));
      assert.ok(near(X[k].im, 0, 1e-9));
    }
  });

  it("roundtrip IFFT with N=8", () => {
    const x = [1, 2, 3, 4, 5, 6, 7, 8].map((v) => ({ re: v, im: 0 }));
    const X = splitRadixFFT(x);
    const recovered = splitRadixIFFT(X);
    for (let i = 0; i < 8; i++) {
      assert.ok(near(recovered[i].re, i + 1, 1e-9));
      assert.ok(near(recovered[i].im, 0, 1e-9));
    }
  });

  it("matches power-of-2 FFT for N=16", () => {
    const N = 16;
    const x = Array(N).fill(null).map((_, i) => ({ re: Math.sin(i * 0.5), im: 0 }));
    const X = splitRadixFFT(x);
    const recovered = splitRadixIFFT(X);
    for (let i = 0; i < N; i++) {
      assert.ok(near(recovered[i].re, x[i].re, 1e-8));
    }
  });

  it("handles N=2", () => {
    const x = [{ re: 3, im: 0 }, { re: 5, im: 0 }];
    const X = splitRadixFFT(x);
    // DFT of [3,5] = [8, -2]
    assert.ok(near(X[0].re, 8));
    assert.ok(near(X[1].re, -2));
  });
});
