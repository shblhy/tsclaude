import { egyptianFraction, fibonacci as fibEgyptian } from "./egyptian_fraction";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("EgyptianFraction", () => {
  it("decomposes simple fractions", () => {
    // 2/3 = 1/2 + 1/6
    const r = egyptianFraction(2, 3);
    assert.ok(r.length > 0);
    // verify sum equals 2/3
    let numSum = 0n, denSum = 1n;
    for (const d of r) {
      numSum = numSum * BigInt(d) + denSum;
      denSum = denSum * BigInt(d);
      const g = gcd(numSum, denSum);
      numSum /= g; denSum /= g;
    }
    assert.strictEqual(numSum, 2n);
    assert.strictEqual(denSum, 3n);
  });

  it("decomposes 3/4", () => {
    const r = egyptianFraction(3, 4);
    // Check sum = 3/4
    let numSum = 0n, denSum = 1n;
    for (const d of r) {
      numSum = numSum * BigInt(d) + denSum;
      denSum = denSum * BigInt(d);
      const g = gcd(numSum, denSum);
      numSum /= g; denSum /= g;
    }
    assert.strictEqual(numSum, 3n);
    assert.strictEqual(denSum, 4n);
  });

  it("all denominators are distinct", () => {
    const r = egyptianFraction(5, 7);
    assert.strictEqual(new Set(r).size, r.length);
  });

  it("1/n = [n]", () => {
    assert.deepStrictEqual(egyptianFraction(1, 5), [5n]);
  });
});

function gcd(a: bigint, b: bigint): bigint {
  while (b) { [a, b] = [b, a % b]; }
  return a;
}
