import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { berlekampMassey, linearRecurrenceNext } from "./berlekamp_massey.js";

describe("BerlekampMassey", () => {
  it("finds recurrence for Fibonacci sequence", () => {
    const fib = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55];
    const rec = berlekampMassey(fib);
    // Fibonacci: f(n) = f(n-1) + f(n-2)
    assert.equal(rec.length, 2);
    assert.equal(rec[0], 1); // coefficient for f(n-1)
    assert.equal(rec[1], 1); // coefficient for f(n-2)
  });

  it("finds recurrence for constant sequence", () => {
    const seq = [3, 3, 3, 3, 3];
    const rec = berlekampMassey(seq);
    assert.equal(rec.length, 1);
    assert.equal(rec[0], 1);
  });

  it("finds recurrence for powers of 2", () => {
    const seq = [1, 2, 4, 8, 16, 32];
    const rec = berlekampMassey(seq);
    assert.equal(rec.length, 1);
    assert.equal(rec[0], 2);
  });

  it("finds recurrence for tribonacci", () => {
    const tri = [1, 1, 2, 4, 7, 13, 24, 44];
    const rec = berlekampMassey(tri);
    assert.equal(rec.length, 3);
    // tribonacci: f(n) = f(n-1) + f(n-2) + f(n-3)
    assert.equal(rec[0], 1);
    assert.equal(rec[1], 1);
    assert.equal(rec[2], 1);
  });

  it("predicts next term using found recurrence", () => {
    const fib = [1, 1, 2, 3, 5, 8, 13, 21];
    const rec = berlekampMassey(fib);
    const next = linearRecurrenceNext(fib, rec);
    assert.equal(next, 34);
  });

  it("handles sequence of length 1", () => {
    const rec = berlekampMassey([5]);
    assert.equal(rec.length, 1);
  });
});
