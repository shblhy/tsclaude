import { bell, bellTriangle, bellMod } from "./bell_numbers";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("BellNumbers", () => {
  it("returns correct Bell numbers B(0)..B(9)", () => {
    // B(0)=1,B(1)=1,B(2)=2,B(3)=5,B(4)=15,B(5)=52,B(6)=203,B(7)=877,B(8)=4140,B(9)=21147
    const expected = [1n, 1n, 2n, 5n, 15n, 52n, 203n, 877n, 4140n, 21147n];
    for (let i = 0; i < expected.length; i++) {
      assert.strictEqual(bell(i), expected[i], `B(${i})`);
    }
  });

  it("bellTriangle produces correct first rows", () => {
    const tri = bellTriangle(4);
    // Row 0: [1]
    // Row 1: [1, 2]
    // Row 2: [2, 3, 5]
    // Row 3: [5, 7, 10, 15]
    assert.deepStrictEqual(tri[0], [1n]);
    assert.deepStrictEqual(tri[1], [1n, 2n]);
    assert.deepStrictEqual(tri[2], [2n, 3n, 5n]);
    assert.deepStrictEqual(tri[3], [5n, 7n, 10n, 15n]);
  });

  it("bellMod computes B(n) mod p correctly", () => {
    const MOD = 1000000007n;
    assert.strictEqual(bellMod(5, MOD), 52n);
    assert.strictEqual(bellMod(9, MOD), 21147n);
  });
});
