import { derangement, derangementMod, subfactorial } from "./derangement_count";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("DerangementCount", () => {
  it("returns correct derangement numbers D(0)..D(8)", () => {
    // D(0)=1,D(1)=0,D(2)=1,D(3)=2,D(4)=9,D(5)=44,D(6)=265,D(7)=1854,D(8)=14833
    const expected = [1n, 0n, 1n, 2n, 9n, 44n, 265n, 1854n, 14833n];
    for (let i = 0; i < expected.length; i++) {
      assert.strictEqual(derangement(i), expected[i], `D(${i})`);
    }
  });

  it("subfactorial is alias for derangement", () => {
    assert.strictEqual(subfactorial(5), derangement(5));
    assert.strictEqual(subfactorial(0), 1n);
  });

  it("derangementMod computes correctly mod p", () => {
    const MOD = 1000000007n;
    assert.strictEqual(derangementMod(5, MOD), 44n);
    assert.strictEqual(derangementMod(8, MOD), 14833n);
  });

  it("throws on negative input", () => {
    assert.throws(() => derangement(-1), RangeError);
  });
});
