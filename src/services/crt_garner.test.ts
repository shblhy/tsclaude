import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { garner } from "./crt_garner.js";

describe("garner", () => {
  it("should reconstruct number from residues", () => {
    // x = 7, moduli = [3, 5, 7]
    // 7 mod 3 = 1, 7 mod 5 = 2, 7 mod 7 = 0
    const result = garner([1n, 2n, 0n], [3n, 5n, 7n]);
    assert.equal(result % (3n * 5n * 7n), 7n);
  });

  it("should handle x=0", () => {
    const result = garner([0n, 0n, 0n], [2n, 3n, 5n]);
    assert.equal(result, 0n);
  });

  it("should work with two moduli", () => {
    // x = 11, mod 4 = 3, mod 7 = 4
    const result = garner([3n, 4n], [4n, 7n]);
    assert.equal(result % (4n * 7n), 11n);
  });

  it("should reconstruct large numbers", () => {
    const x = 1234567n;
    const mods = [1009n, 1013n, 1019n];
    const rems = mods.map(m => x % m);
    const result = garner(rems, mods);
    assert.equal(result, x);
  });
});
