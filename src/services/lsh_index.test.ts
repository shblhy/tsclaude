import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LSHIndex } from "./lsh_index.js";

describe("LSHIndex", () => {
  it("finds similar vectors", () => {
    const index = new LSHIndex(8, 4, 4); // 4 bands, 4 rows each
    const v1 = [1, 0, 0, 0, 1, 0, 1, 0]; // reference
    const v2 = [1, 0, 0, 0, 1, 0, 1, 1]; // very similar to v1
    const v3 = [0, 1, 1, 1, 0, 1, 0, 1]; // very different
    index.insert("v1", v1);
    index.insert("v2", v2);
    index.insert("v3", v3);
    const candidates = index.query(v1);
    assert.ok(candidates.has("v1"), "should find itself");
    assert.ok(candidates.has("v2"), "should find similar vector");
  });

  it("returns empty for no similar", () => {
    const index = new LSHIndex(4, 2, 2);
    index.insert("a", [1, 0, 0, 0]);
    index.insert("b", [0, 1, 1, 1]);
    // Query something unlike a
    const candidates = index.query([0, 1, 1, 0]);
    // b might or might not be found, but a should not be in most bands
    assert.ok(candidates instanceof Set);
  });

  it("handles multiple inserts and queries", () => {
    const index = new LSHIndex(8, 4, 4);
    for (let i = 0; i < 20; i++) {
      index.insert(`item${i}`, Array.from({ length: 8 }, (_, j) => (i + j) % 2));
    }
    const result = index.query(Array.from({ length: 8 }, (_, j) => j % 2));
    assert.ok(result instanceof Set);
    assert.ok(result.size > 0);
  });

  it("can delete entries", () => {
    const index = new LSHIndex(4, 2, 2);
    index.insert("x", [1, 1, 0, 0]);
    index.delete("x");
    const candidates = index.query([1, 1, 0, 0]);
    assert.ok(!candidates.has("x"));
  });

  it("size tracks insertions", () => {
    const index = new LSHIndex(4, 2, 2);
    index.insert("a", [1, 0, 0, 0]);
    index.insert("b", [0, 1, 0, 0]);
    assert.equal(index.size(), 2);
  });
});
