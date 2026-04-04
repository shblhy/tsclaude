import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ModInt, modPow, modInverse, modFactorial } from "./modular_arithmetic.js";

describe("ModularArithmetic", () => {
  const MOD = 1_000_000_007n;

  it("modPow computes fast exponentiation", () => {
    assert.equal(modPow(2n, 10n, MOD), 1024n);
    assert.equal(modPow(3n, 0n, MOD), 1n);
    assert.equal(modPow(0n, 5n, MOD), 0n);
  });

  it("modInverse using Fermat's little theorem", () => {
    const inv = modInverse(3n, MOD);
    assert.equal((3n * inv) % MOD, 1n);
  });

  it("ModInt addition and multiplication", () => {
    const a = new ModInt(5n, MOD);
    const b = new ModInt(3n, MOD);
    assert.equal(a.add(b).val, 8n);
    assert.equal(a.mul(b).val, 15n);
  });

  it("ModInt subtraction wraps correctly", () => {
    const a = new ModInt(2n, MOD);
    const b = new ModInt(5n, MOD);
    assert.equal(a.sub(b).val, MOD - 3n);
  });

  it("modFactorial computes n! mod p", () => {
    assert.equal(modFactorial(5n, MOD), 120n);
    assert.equal(modFactorial(0n, MOD), 1n);
    assert.equal(modFactorial(10n, MOD), 3628800n);
  });
});
