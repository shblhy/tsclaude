import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { babyStepGiantStep, discreteLog } from "./discrete_log.js";

describe("DiscreteLog", () => {
  it("solves 2^x ≡ 3 (mod 5) => x=3", () => {
    // 2^3=8≡3 mod5
    const x = babyStepGiantStep(2, 3, 5);
    assert.ok(x !== null);
    assert.equal(modPow(2, x!, 5), 3);
  });

  it("solves 3^x ≡ 13 (mod 17)", () => {
    const x = babyStepGiantStep(3, 13, 17);
    assert.ok(x !== null);
    assert.equal(modPow(3, x!, 17), 13);
  });

  it("returns null when no solution", () => {
    // 2^x mod 4 can only be 0,2 — never 3
    const x = babyStepGiantStep(2, 3, 4);
    assert.equal(x, null);
  });

  it("handles x=0 case: g^0=1", () => {
    const x = babyStepGiantStep(5, 1, 7);
    assert.ok(x !== null);
    assert.equal(modPow(5, x!, 7), 1);
  });

  it("discreteLog convenience wrapper", () => {
    const x = discreteLog(3, 1, 7);
    assert.ok(x !== null);
    assert.equal(modPow(3, x!, 7), 1);
  });

  it("large prime mod", () => {
    const p = 1000003;
    const g = 2;
    const h = modPow(g, 12345, p);
    const x = babyStepGiantStep(g, h, p);
    assert.ok(x !== null);
    assert.equal(modPow(g, x!, p), h);
  });
});

function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  base %= mod;
  while (exp > 0) {
    if (exp & 1) result = result * base % mod;
    base = base * base % mod;
    exp >>= 1;
  }
  return result;
}
