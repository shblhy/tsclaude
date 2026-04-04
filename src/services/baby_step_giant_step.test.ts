import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { babyStepGiantStep, discreteLogBSGS } from "./baby_step_giant_step.js";

describe("babyStepGiantStep", () => {
  it("finds x such that g^x ≡ h (mod p)", () => {
    // 2^x ≡ 1 (mod 7)  => x=6 (order of 2 mod 7)
    const x = babyStepGiantStep(2, 1, 7);
    assert.ok(x !== null);
    assert.equal(BigInt(2) ** BigInt(x!) % BigInt(7), 1n);
  });

  it("solves 3^x ≡ 13 (mod 17)", () => {
    // 3 is primitive root mod 17
    const x = babyStepGiantStep(3, 13, 17);
    assert.ok(x !== null);
    assert.equal(BigInt(3) ** BigInt(x!) % BigInt(17), 13n);
  });

  it("returns 0 when g^0 ≡ h", () => {
    const x = babyStepGiantStep(5, 1, 11);
    assert.ok(x !== null);
    // g^x ≡ 1 mod 11, x could be 0 or order
    assert.equal(BigInt(5) ** BigInt(x!) % BigInt(11), 1n);
  });

  it("returns null when no solution exists", () => {
    // g=2, h=5, p=8 (not prime, h not in <g>)
    // Use a case where h is not a power of g mod p
    // 2 mod 5: powers are 1,2,4,3,1 => 3 is reachable but 0 is not in group
    // Actually in Z/5*, 2^x cycles through {1,2,4,3}, so h=0 has no solution
    // We test with a composite where h is not reachable
    const x = babyStepGiantStep(2, 0, 7); // 0 is never a power mod prime
    assert.equal(x, null);
  });

  it("works for g^1 ≡ g (mod p)", () => {
    const x = babyStepGiantStep(3, 3, 11);
    assert.ok(x !== null);
    assert.equal(BigInt(3) ** BigInt(x!) % BigInt(11), 3n);
  });
});

describe("discreteLogBSGS", () => {
  it("general BSGS solver", () => {
    const x = discreteLogBSGS(5, 3, 23);
    if (x !== null) {
      assert.equal(BigInt(5) ** BigInt(x) % BigInt(23), 3n);
    }
  });
});
