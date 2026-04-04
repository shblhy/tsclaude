import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  findLinearRecurrence,
  nthTermLinearRecurrence,
} from "./linear_recurrence.js";

describe("findLinearRecurrence", () => {
  it("finds Fibonacci recurrence a[n] = a[n-1] + a[n-2]", () => {
    const fibs = [1, 1, 2, 3, 5, 8, 13, 21];
    const coeffs = findLinearRecurrence(fibs);
    // Expect coefficients [1, 1] meaning a[n] = 1*a[n-1] + 1*a[n-2]
    assert.equal(coeffs.length, 2);
    assert.ok(Math.abs(coeffs[0] - 1) < 1e-9);
    assert.ok(Math.abs(coeffs[1] - 1) < 1e-9);
  });

  it("finds constant sequence recurrence", () => {
    const seq = [5, 5, 5, 5, 5, 5];
    const coeffs = findLinearRecurrence(seq);
    assert.equal(coeffs.length, 1);
    assert.ok(Math.abs(coeffs[0] - 1) < 1e-9);
  });

  it("finds geometric sequence recurrence", () => {
    const seq = [2, 4, 8, 16, 32, 64]; // a[n] = 2*a[n-1]
    const coeffs = findLinearRecurrence(seq);
    assert.equal(coeffs.length, 1);
    assert.ok(Math.abs(coeffs[0] - 2) < 1e-9);
  });
});

describe("nthTermLinearRecurrence", () => {
  it("computes nth Fibonacci number", () => {
    const coeffs = [1, 1]; // f[n] = f[n-1] + f[n-2]
    const init = [1, 1];    // f[0]=1, f[1]=1
    // f: 1,1,2,3,5,8,13,21,34,55
    assert.equal(nthTermLinearRecurrence(coeffs, init, 0), 1);
    assert.equal(nthTermLinearRecurrence(coeffs, init, 1), 1);
    assert.equal(nthTermLinearRecurrence(coeffs, init, 4), 5);
    assert.equal(nthTermLinearRecurrence(coeffs, init, 9), 55);
  });

  it("computes constant sequence", () => {
    const coeffs = [1];
    const init = [7];
    for (let i = 0; i < 5; i++) {
      assert.equal(nthTermLinearRecurrence(coeffs, init, i), 7);
    }
  });

  it("computes tribonacci", () => {
    // t[n] = t[n-1]+t[n-2]+t[n-3], init 0,0,1
    const coeffs = [1, 1, 1];
    const init = [0, 0, 1];
    // 0,0,1,1,2,4,7,13,...
    assert.equal(nthTermLinearRecurrence(coeffs, init, 6), 7);
    assert.equal(nthTermLinearRecurrence(coeffs, init, 7), 13);
  });
});
