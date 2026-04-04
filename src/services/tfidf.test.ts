import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TFIDF } from "./tfidf.js";

describe("TFIDF", () => {
  it("adds documents and computes tf-idf scores", () => {
    const tfidf = new TFIDF();
    tfidf.addDocument("doc1", ["cat", "dog", "cat"]);
    tfidf.addDocument("doc2", ["dog", "fish"]);
    // 'cat' appears only in doc1 => higher idf
    const score = tfidf.score("doc1", "cat");
    assert.ok(score > 0);
  });

  it("term in all docs has lower idf", () => {
    const tfidf = new TFIDF();
    tfidf.addDocument("d1", ["common", "rare"]);
    tfidf.addDocument("d2", ["common", "other"]);
    const scoreCommon = tfidf.score("d1", "common");
    const scoreRare = tfidf.score("d1", "rare");
    assert.ok(scoreRare > scoreCommon, `rare=${scoreRare} should > common=${scoreCommon}`);
  });

  it("ranks documents by query relevance", () => {
    const tfidf = new TFIDF();
    tfidf.addDocument("about-cats", ["cat", "cat", "kitten", "meow"]);
    tfidf.addDocument("about-dogs", ["dog", "puppy", "bark"]);
    tfidf.addDocument("mixed", ["cat", "dog"]);
    const results = tfidf.search(["cat", "kitten"]);
    assert.equal(results[0], "about-cats");
  });

  it("returns zero for unknown term", () => {
    const tfidf = new TFIDF();
    tfidf.addDocument("d1", ["hello"]);
    assert.equal(tfidf.score("d1", "unknown"), 0);
  });

  it("returns top-k results", () => {
    const tfidf = new TFIDF();
    for (let i = 0; i < 10; i++) tfidf.addDocument(`doc${i}`, [`word${i}`, "common"]);
    const results = tfidf.search(["word3"], 3);
    assert.equal(results.length, 3);
    assert.equal(results[0], "doc3");
  });
});
