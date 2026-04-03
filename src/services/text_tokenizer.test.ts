import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TextTokenizer } from "./text_tokenizer.ts";

describe("TextTokenizer", () => {
  it("tokenizes simple text", () => {
    const t = new TextTokenizer();
    assert.deepEqual(t.tokenize("hello world"), ["hello", "world"]);
  });

  it("lowercases by default", () => {
    const t = new TextTokenizer();
    assert.deepEqual(t.tokenize("Hello World"), ["hello", "world"]);
  });

  it("preserves case when lowercase=false", () => {
    const t = new TextTokenizer({ lowercase: false });
    assert.deepEqual(t.tokenize("Hello World"), ["Hello", "World"]);
  });

  it("filters stop words", () => {
    const t = new TextTokenizer({ stopWords: new Set(["the", "a", "is"]) });
    assert.deepEqual(t.tokenize("the cat is a dog"), ["cat", "dog"]);
  });

  it("splits on punctuation", () => {
    const t = new TextTokenizer();
    const tokens = t.tokenize("hello, world! how are you?");
    assert.ok(tokens.includes("hello"));
    assert.ok(tokens.includes("world"));
  });

  it("counts token frequency", () => {
    const t = new TextTokenizer();
    const { frequencies } = t.analyze("cat dog cat");
    assert.equal(frequencies.get("cat"), 2);
    assert.equal(frequencies.get("dog"), 1);
  });

  it("returns unique and total counts", () => {
    const t = new TextTokenizer();
    const stats = t.analyze("a b a c a");
    assert.equal(stats.totalCount, 5);
    assert.equal(stats.uniqueCount, 3);
  });

  it("topN returns top n tokens by frequency", () => {
    const t = new TextTokenizer();
    const top = t.topN("a b a c a b", 2);
    assert.equal(top[0][0], "a");
    assert.equal(top[0][1], 3);
    assert.equal(top[1][0], "b");
    assert.equal(top[1][1], 2);
  });

  it("handles empty string", () => {
    const t = new TextTokenizer();
    assert.deepEqual(t.tokenize(""), []);
  });
});
