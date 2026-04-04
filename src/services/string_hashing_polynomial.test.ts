import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PolynomialHash, doubleHash } from "./string_hashing_polynomial.js";

describe("StringHashingPolynomial", () => {
  it("computes hash for a string", () => {
    const h = new PolynomialHash("hello");
    const hash = h.getHash(0, 4);
    assert.ok(typeof hash === "number");
    assert.ok(hash >= 0);
  });

  it("same substrings have equal hashes", () => {
    const h = new PolynomialHash("abcabc");
    const hash1 = h.getHash(0, 2); // "abc"
    const hash2 = h.getHash(3, 5); // "abc"
    assert.equal(hash1, hash2);
  });

  it("different substrings have different hashes", () => {
    const h = new PolynomialHash("abcdef");
    const hash1 = h.getHash(0, 2); // "abc"
    const hash2 = h.getHash(1, 3); // "bcd"
    assert.notEqual(hash1, hash2);
  });

  it("double hash reduces collision probability", () => {
    const h1 = doubleHash("abcabc", 0, 2);
    const h2 = doubleHash("abcabc", 3, 5);
    assert.deepEqual(h1, h2);

    const h3 = doubleHash("abcdef", 0, 2);
    const h4 = doubleHash("abcdef", 1, 3);
    assert.notDeepEqual(h3, h4);
  });

  it("supports string matching", () => {
    const text = new PolynomialHash("ababcabab");
    const pattern = new PolynomialHash("abab");
    const pHash = pattern.getHash(0, 3);
    const matches: number[] = [];
    const pLen = 4;
    for (let i = 0; i <= 9 - pLen; i++) {
      if (text.getHash(i, i + pLen - 1) === pHash) {
        matches.push(i);
      }
    }
    assert.ok(matches.includes(0));
    assert.ok(matches.includes(5));
  });

  it("handles single character", () => {
    const h = new PolynomialHash("a");
    const hash = h.getHash(0, 0);
    assert.ok(hash > 0);
  });
});
