import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  mobius,
  mobiusSieve,
  mobiusInversion,
  sumMobius,
} from "./mobius_function.js";

describe("MobiusFunction", () => {
  it("μ(1) = 1", () => assert.equal(mobius(1), 1));
  it("μ(p) = -1 for prime p", () => {
    assert.equal(mobius(2), -1);
    assert.equal(mobius(7), -1);
  });
  it("μ(p*q) = 1 for distinct primes", () => {
    assert.equal(mobius(6), 1);  // 2*3
    assert.equal(mobius(15), 1); // 3*5
  });
  it("μ(p^2) = 0 for prime square", () => {
    assert.equal(mobius(4), 0);  // 2^2
    assert.equal(mobius(9), 0);  // 3^2
  });
  it("μ(30) = -1 (2*3*5, 3 distinct primes)", () => {
    assert.equal(mobius(30), -1);
  });

  it("mobiusSieve computes all μ(i) up to n", () => {
    const mu = mobiusSieve(10);
    assert.equal(mu[1], 1);
    assert.equal(mu[2], -1);
    assert.equal(mu[4], 0);
    assert.equal(mu[6], 1);
    assert.equal(mu[10], 1); // 2*5
  });

  it("sumMobius: sum_{d|n} μ(d) = [n==1]", () => {
    // This is a fundamental property
    assert.equal(sumMobius(1), 1);
    assert.equal(sumMobius(6), 0);
    assert.equal(sumMobius(12), 0);
  });

  it("mobiusInversion example: F(n)=n => f(n)=φ(n)", () => {
    // If F(n) = sum_{d|n} f(d), then f = mobius inversion of F
    // For F(n) = n: f(n) = φ(n) (Euler totient)
    const F = (n: number) => n;
    const f6 = mobiusInversion(6, F);
    assert.equal(f6, 2); // φ(6) = 2
  });
});
