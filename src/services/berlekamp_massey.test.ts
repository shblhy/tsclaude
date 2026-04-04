import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { berlekampMassey, extendSequence } from "./berlekamp_massey.js";

describe("berlekampMassey", () => {
  it("finds LFSR for Fibonacci sequence", () => {
    // Fibonacci: 0 1 1 2 3 5 8 13... -> s[n] = s[n-1] + s[n-2]
    const seq = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34];
    const lfsr = berlekampMassey(seq);
    assert.equal(lfsr.length, 2);
    assert.deepEqual(lfsr, [1, 1]);
  });

  it("finds LFSR for constant sequence", () => {
    // s[n] = 5 -> s[n] = s[n-1]
    const seq = [5, 5, 5, 5, 5];
    const lfsr = berlekampMassey(seq);
    assert.equal(lfsr.length, 1);
  });

  it("finds LFSR for geometric sequence", () => {
    // 1 2 4 8 16 -> s[n] = 2*s[n-1]
    const seq = [1, 2, 4, 8, 16, 32];
    const lfsr = berlekampMassey(seq);
    assert.equal(lfsr.length, 1);
    assert.deepEqual(lfsr, [2]);
  });

  it("handles empty sequence", () => {
    const lfsr = berlekampMassey([]);
    assert.deepEqual(lfsr, []);
  });

  it("handles single element", () => {
    const lfsr = berlekampMassey([7]);
    assert.ok(lfsr.length <= 1);
  });

  it("finds LFSR for tribonacci-like sequence", () => {
    // s[n] = s[n-1] + s[n-2] + s[n-3]
    const seq = [0, 0, 1, 1, 2, 4, 7, 13, 24, 44];
    const lfsr = berlekampMassey(seq);
    assert.equal(lfsr.length, 3);
  });

  it("LFSR correctly predicts next values", () => {
    const seq = [1, 1, 2, 3, 5, 8];
    const lfsr = berlekampMassey(seq);
    const next = extendSequence(seq, lfsr, 2);
    assert.deepEqual(next, [13, 21]);
  });

  it("finds LFSR for period-2 sequence", () => {
    // 1 0 1 0 1 0 ...
    const seq = [1, 0, 1, 0, 1, 0];
    const lfsr = berlekampMassey(seq);
    assert.ok(lfsr.length <= 2);
  });
});
