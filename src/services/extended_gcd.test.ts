import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  extendedGcd,
  gcd,
  lcm,
  modInverseExt,
  linearDiophantine,
} from "./extended_gcd.js";

describe("ExtendedGcd", () => {
  it("gcd basics", () => {
    assert.equal(gcd(12, 8), 4);
    assert.equal(gcd(17, 13), 1);
    assert.equal(gcd(0, 5), 5);
    assert.equal(gcd(7, 0), 7);
  });

  it("lcm basics", () => {
    assert.equal(lcm(4, 6), 12);
    assert.equal(lcm(3, 7), 21);
  });

  it("extendedGcd returns Bezout coefficients", () => {
    const { g, x, y } = extendedGcd(35, 15);
    assert.equal(g, 5);
    assert.equal(35 * x + 15 * y, 5);
  });

  it("extendedGcd coprime pair", () => {
    const { g, x, y } = extendedGcd(17, 13);
    assert.equal(g, 1);
    assert.equal(17 * x + 13 * y, 1);
  });

  it("modInverseExt computes modular inverse", () => {
    const inv = modInverseExt(3, 7);
    assert.equal(inv, 5); // 3*5 = 15 ≡ 1 (mod 7)
    assert.equal((3 * inv) % 7, 1);
  });

  it("modInverseExt returns null when no inverse exists", () => {
    assert.equal(modInverseExt(4, 6), null); // gcd(4,6)=2 ≠ 1
  });

  it("linearDiophantine finds integer solution ax+by=c", () => {
    const sol = linearDiophantine(4, 6, 2);
    assert.ok(sol !== null);
    assert.equal(4 * sol!.x + 6 * sol!.y, 2);
  });

  it("linearDiophantine returns null when no solution", () => {
    assert.equal(linearDiophantine(4, 6, 3), null); // gcd(4,6)=2, 2∤3
  });
});
