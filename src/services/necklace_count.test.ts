import { necklaceCount, braceletCount } from "./necklace_count";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("NecklaceCount", () => {
  it("counts necklaces with k colors of length n", () => {
    // Necklace(n=3, k=2) = (2^3 + 2) / 3 = 10/3 — not integer; actually = 4
    // N(3,2)=4: 000,001,011,111 (aperiodic + periodic)
    assert.strictEqual(necklaceCount(3, 2), 4);
    // N(4,2)=6
    assert.strictEqual(necklaceCount(4, 2), 6);
    // N(1,k)=k (just one bead)
    assert.strictEqual(necklaceCount(1, 3), 3);
    // N(2,3)=6: (3*3+3)/2 = 6
    assert.strictEqual(necklaceCount(2, 3), 6);
  });

  it("counts bracelets (necklaces with reflection symmetry)", () => {
    // Bracelet(3,2)=4
    assert.strictEqual(braceletCount(3, 2), 4);
    // Bracelet(4,2)=6
    assert.strictEqual(braceletCount(4, 2), 6);
    // Bracelet(5,2)=8
    assert.strictEqual(braceletCount(5, 2), 8);
  });

  it("necklace n=1 equals number of colors", () => {
    assert.strictEqual(necklaceCount(1, 5), 5);
  });
});
