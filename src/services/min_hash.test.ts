import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MinHash } from "./min_hash.js";

describe("MinHash", () => {
  it("identical sets have similarity 1", () => {
    const mh = new MinHash(128);
    const s = new Set(["a", "b", "c", "d", "e"]);
    const sig1 = mh.signature(s);
    const sig2 = mh.signature(s);
    assert.equal(mh.estimateSimilarity(sig1, sig2), 1.0);
  });

  it("disjoint sets have similarity near 0", () => {
    const mh = new MinHash(256);
    const s1 = new Set(["a", "b", "c"]);
    const s2 = new Set(["x", "y", "z"]);
    const sim = mh.estimateSimilarity(mh.signature(s1), mh.signature(s2));
    assert.ok(sim < 0.1, `Expected < 0.1, got ${sim}`);
  });

  it("overlapping sets have intermediate similarity", () => {
    const mh = new MinHash(512);
    // Jaccard = 2/4 = 0.5
    const s1 = new Set(["a", "b", "c", "d"]);
    const s2 = new Set(["c", "d", "e", "f"]);
    const sim = mh.estimateSimilarity(mh.signature(s1), mh.signature(s2));
    assert.ok(sim > 0.3 && sim < 0.7, `Expected ~0.5, got ${sim}`);
  });

  it("exact jaccard vs estimate", () => {
    const mh = new MinHash(512);
    const s1 = new Set(Array.from({ length: 100 }, (_, i) => `item${i}`));
    const s2 = new Set(Array.from({ length: 100 }, (_, i) => `item${i + 50}`));
    // Intersection = 50, Union = 150, Jaccard = 1/3
    const sim = mh.estimateSimilarity(mh.signature(s1), mh.signature(s2));
    assert.ok(Math.abs(sim - 1/3) < 0.08, `Expected ~0.333, got ${sim}`);
  });

  it("signature length matches numHashes", () => {
    const mh = new MinHash(64);
    const sig = mh.signature(new Set(["x", "y"]));
    assert.equal(sig.length, 64);
  });
});
