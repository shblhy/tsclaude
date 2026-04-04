import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { matMul, matPow, fibMod } from "./matrix_exponentiation_mod.js";

describe("matrixExponentiationMod", () => {
  const MOD = 1000000007n;

  it("multiplies 2x2 matrices", () => {
    const A = [[1n, 1n], [1n, 0n]];
    const B = [[1n, 0n], [0n, 1n]]; // identity
    const C = matMul(A, B, MOD);
    assert.deepEqual(C, A);
  });

  it("identity matrix power returns identity", () => {
    const I = [[1n, 0n], [0n, 1n]];
    const result = matPow(I, 100n, MOD);
    assert.deepEqual(result, I);
  });

  it("computes Fibonacci with matrix exponentiation", () => {
    // F(10) = 55
    assert.equal(fibMod(10n, MOD), 55n);
  });

  it("computes large Fibonacci mod", () => {
    // F(50) = 12586269025
    assert.equal(fibMod(50n, MOD), 12586269025n % MOD);
  });

  it("handles power of 0", () => {
    const A = [[2n, 3n], [1n, 4n]];
    const result = matPow(A, 0n, MOD);
    // A^0 = identity
    assert.deepEqual(result, [[1n, 0n], [0n, 1n]]);
  });

  it("handles power of 1", () => {
    const A = [[2n, 3n], [1n, 4n]];
    const result = matPow(A, 1n, MOD);
    assert.deepEqual(result, A);
  });

  it("applies modular arithmetic correctly", () => {
    const A = [[1000000006n, 0n], [0n, 1000000006n]]; // -1 mod MOD
    const result = matPow(A, 2n, MOD);
    // (-1)^2 = 1
    assert.deepEqual(result, [[1n, 0n], [0n, 1n]]);
  });

  it("computes 3x3 matrix power", () => {
    // Tribonacci via 3x3 matrix
    const T = [[1n, 1n, 1n], [1n, 0n, 0n], [0n, 1n, 0n]];
    const result = matPow(T, 5n, MOD);
    assert.ok(result[0][0] > 0n);
  });
});
