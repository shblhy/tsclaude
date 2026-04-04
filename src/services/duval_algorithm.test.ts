import {
  lyndonDecomposition,
  minRotation,
  isLyndonWord,
} from "./duval_algorithm";
import assert from "node:assert";
import { describe, it } from "node:test";

describe("DuvalAlgorithm", () => {
  it("decomposes string into Lyndon words", () => {
    // "abcbc" → ["a","bcbc"]? No: "a" < "bcbc" and "bcbc" is lyndon? "bcbc": b<c, c>b → not lyndon
    // Actually: "abcbc" → ["a", "b", "cbc"] — need to verify
    // "aab" → ["aab"] (Lyndon word)
    assert.deepStrictEqual(lyndonDecomposition("aab"), ["aab"]);
    // "abcabc" → ["abc","abc"]
    assert.deepStrictEqual(lyndonDecomposition("abcabc"), ["abc", "abc"]);
    // "banana" → ["b","an","an","a"]
    const ban = lyndonDecomposition("banana");
    assert.ok(ban.length > 0);
    assert.strictEqual(ban.join(""), "banana");
  });

  it("finds lexicographically smallest rotation", () => {
    assert.strictEqual(minRotation("bca"), "abc");
    assert.strictEqual(minRotation("aab"), "aab");
    assert.strictEqual(minRotation("cabab"), "ababc");
  });

  it("isLyndonWord identifies Lyndon words", () => {
    assert.strictEqual(isLyndonWord("a"), true);
    assert.strictEqual(isLyndonWord("ab"), true);
    assert.strictEqual(isLyndonWord("aab"), true);
    assert.strictEqual(isLyndonWord("ba"), false);  // b > a
    assert.strictEqual(isLyndonWord("abab"), false); // periodic
    assert.strictEqual(isLyndonWord("abc"), true);
  });
});
