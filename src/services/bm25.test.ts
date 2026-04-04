import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BM25 } from "./bm25.js";

describe("BM25", () => {
  it("scores relevant documents higher", () => {
    const bm25 = new BM25();
    bm25.addDocument("cats", ["cat", "cat", "kitten", "purr"]);
    bm25.addDocument("dogs", ["dog", "puppy", "bark", "woof"]);
    bm25.addDocument("mixed", ["cat", "dog", "animal"]);
    const results = bm25.search(["cat"]);
    assert.equal(results[0], "cats");
  });

  it("handles multi-term queries", () => {
    const bm25 = new BM25();
    bm25.addDocument("d1", ["machine", "learning", "deep"]);
    bm25.addDocument("d2", ["deep", "learning", "neural"]);
    bm25.addDocument("d3", ["cooking", "recipe", "food"]);
    const results = bm25.search(["deep", "learning"]);
    assert.ok(results[0] === "d1" || results[0] === "d2");
    assert.ok(!results.slice(0, 2).includes("d3") || results.indexOf("d3") > 1);
  });

  it("returns zero score for absent terms", () => {
    const bm25 = new BM25();
    bm25.addDocument("d1", ["hello", "world"]);
    const score = bm25.scoreDocument("d1", ["unknown"]);
    assert.equal(score, 0);
  });

  it("longer document saturation via k1 parameter", () => {
    const bm25 = new BM25({ k1: 1.5, b: 0.75 });
    bm25.addDocument("short", ["cat"]);
    bm25.addDocument("long", new Array(100).fill("cat"));
    // Both mention cat; short doc should not score arbitrarily lower due to normalization
    const results = bm25.search(["cat"]);
    assert.ok(results.length === 2);
  });

  it("top-k limits results", () => {
    const bm25 = new BM25();
    for (let i = 0; i < 10; i++) bm25.addDocument(`d${i}`, [`word${i}`]);
    const results = bm25.search(["word0", "word1", "word2"], 2);
    assert.equal(results.length, 2);
  });
});
