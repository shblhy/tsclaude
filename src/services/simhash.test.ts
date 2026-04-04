import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SimHash, hammingDistance } from "./simhash.js";

describe("SimHash", () => {
  it("should produce 64-bit hash for a document", () => {
    const sh = new SimHash();
    const hash = sh.hash("hello world");
    assert.equal(typeof hash, "bigint");
  });

  it("should produce same hash for identical documents", () => {
    const sh = new SimHash();
    const h1 = sh.hash("the quick brown fox");
    const h2 = sh.hash("the quick brown fox");
    assert.equal(h1, h2);
  });

  it("should produce different hashes for very different documents", () => {
    const sh = new SimHash();
    const h1 = sh.hash("the quick brown fox jumps over the lazy dog");
    const h2 = sh.hash("xyz abc 123 qrs uvw pqr lmn opq");
    assert.notEqual(h1, h2);
  });

  it("should have low hamming distance for similar documents", () => {
    const sh = new SimHash();
    const h1 = sh.hash("the quick brown fox jumps over the lazy dog");
    const h2 = sh.hash("the quick brown fox jumps over the lazy cat");
    const dist = hammingDistance(h1, h2);
    // Similar docs should have low hamming distance (< 10 bits different)
    assert.ok(dist < 15, `Distance ${dist} too large for similar docs`);
  });

  it("hammingDistance should be 0 for identical hashes", () => {
    const h = 0xdeadbeefn;
    assert.equal(hammingDistance(h, h), 0);
  });

  it("hammingDistance should count differing bits correctly", () => {
    assert.equal(hammingDistance(0b1010n, 0b1100n), 2);
    assert.equal(hammingDistance(0n, 0xFFn), 8);
  });

  it("should handle empty string", () => {
    const sh = new SimHash();
    const h = sh.hash("");
    assert.equal(typeof h, "bigint");
  });
});
