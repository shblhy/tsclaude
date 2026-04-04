import {
  toContinuedFraction,
  fromContinuedFraction,
  convergents,
  sqrtContinuedFraction,
} from "./continued_fraction";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("ContinuedFraction", () => {
  it("converts rational number to continued fraction coefficients", () => {
    // 415/93 = [4; 2, 6, 7]
    assert.deepStrictEqual(toContinuedFraction(415, 93), [4, 2, 6, 7]);
    // 3/1 = [3]
    assert.deepStrictEqual(toContinuedFraction(3, 1), [3]);
    // 7/3 = [2; 3]
    assert.deepStrictEqual(toContinuedFraction(7, 3), [2, 3]);
  });

  it("converts continued fraction coefficients back to rational", () => {
    const [n, d] = fromContinuedFraction([4, 2, 6, 7]);
    assert.strictEqual(n, 415);
    assert.strictEqual(d, 93);
  });

  it("convergents returns list of rational approximations", () => {
    // [3; 7, 15, 1] converges to pi
    const cvg = convergents([3, 7, 15, 1]);
    assert.strictEqual(cvg[0][0], 3);
    assert.strictEqual(cvg[0][1], 1);
    assert.strictEqual(cvg[1][0], 22);
    assert.strictEqual(cvg[1][1], 7);
  });

  it("sqrtContinuedFraction returns periodic CF for sqrt(2)", () => {
    // sqrt(2) = [1; 2, 2, 2, ...]  (period=[2])
    const { a0, period } = sqrtContinuedFraction(2);
    assert.strictEqual(a0, 1);
    assert.deepStrictEqual(period, [2]);
  });

  it("sqrtContinuedFraction for sqrt(3)", () => {
    // sqrt(3) = [1; 1, 2, 1, 2, ...]  (period=[1,2])
    const { a0, period } = sqrtContinuedFraction(3);
    assert.strictEqual(a0, 1);
    assert.deepStrictEqual(period, [1, 2]);
  });
});
