import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { haarForward, haarInverse, haarForward2D, haarInverse2D } from "./haar_wavelet.js";

const EPS = 1e-9;
function near(a: number, b: number) { return Math.abs(a - b) < EPS; }

describe("HaarWavelet", () => {
  it("forward transform of [4,6,10,2] gives correct coefficients", () => {
    const data = [4, 6, 10, 2];
    const result = haarForward(data);
    // Orthonormal: scale by 1/sqrt(2) at each level
    // Level 1: avg0=(4+6)/√2=5√2, diff0=(4-6)/√2=-√2
    //          avg1=(10+2)/√2=6√2, diff1=(10-2)/√2=4√2
    // Level 2: avg=(5√2+6√2)/√2=11, diff=(5√2-6√2)/√2=-1
    // Expected: [11, -1, -√2, 4√2]
    const S2 = Math.SQRT2;
    assert.ok(near(result[0], 11));
    assert.ok(near(result[1], -1));
    assert.ok(near(result[2], -S2));
    assert.ok(near(result[3], 4 * S2));
  });

  it("inverse is exact reverse of forward", () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8];
    const transformed = haarForward(original);
    const recovered = haarInverse(transformed);
    for (let i = 0; i < 8; i++) {
      assert.ok(near(recovered[i], original[i]));
    }
  });

  it("handles power-of-two length 2", () => {
    const data = [3, 5];
    const t = haarForward(data);
    // avg = (3+5)/√2 = 4√2, diff = (3-5)/√2 = -√2
    const S2 = Math.SQRT2;
    assert.ok(near(t[0], 4 * S2));
    assert.ok(near(t[1], -S2));
    const r = haarInverse(t);
    assert.ok(near(r[0], 3));
    assert.ok(near(r[1], 5));
  });

  it("constant signal has all detail zero", () => {
    const data = [7, 7, 7, 7, 7, 7, 7, 7];
    const t = haarForward(data);
    // All detail coefficients should be zero
    for (let i = 1; i < 8; i++) {
      assert.ok(near(t[i], 0));
    }
    // DC component = 7 * sqrt(n) = 7 * sqrt(8) = 7*2*sqrt(2)
    assert.ok(near(t[0], 7 * Math.sqrt(8)));
  });

  it("2D forward and inverse are lossless", () => {
    const matrix = [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
      [9, 10, 11, 12],
      [13, 14, 15, 16],
    ];
    const t = haarForward2D(matrix);
    const r = haarInverse2D(t);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        assert.ok(near(r[i][j], matrix[i][j]));
      }
    }
  });

  it("energy preservation: sum of squares preserved", () => {
    const data = [3, 1, 4, 1, 5, 9, 2, 6];
    const t = haarForward(data);
    const origEnergy = data.reduce((s, v) => s + v * v, 0);
    const transEnergy = t.reduce((s, v) => s + v * v, 0);
    assert.ok(near(origEnergy, transEnergy));
  });
});
