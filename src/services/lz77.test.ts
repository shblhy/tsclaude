import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lz77Encode, lz77Decode } from "./lz77.js";

describe("lz77Encode / lz77Decode", () => {
  it("encodes and decodes a simple repeated string", () => {
    const input = "abcabcabc";
    const tokens = lz77Encode(input);
    const decoded = lz77Decode(tokens);
    assert.equal(decoded, input);
  });

  it("encodes and decodes a string with no repetitions", () => {
    const input = "abcdef";
    const tokens = lz77Encode(input);
    const decoded = lz77Decode(tokens);
    assert.equal(decoded, input);
  });

  it("encodes and decodes empty string", () => {
    const tokens = lz77Encode("");
    assert.deepEqual(tokens, []);
    assert.equal(lz77Decode([]), "");
  });

  it("encodes highly repetitive string with fewer tokens than characters", () => {
    const input = "aaaaaaaaaa"; // 10 a's
    const tokens = lz77Encode(input);
    const decoded = lz77Decode(tokens);
    assert.equal(decoded, input);
    // Should compress: first token is literal 'a', rest use back-references
    assert.ok(tokens.length < input.length);
  });

  it("handles single character", () => {
    const input = "x";
    const tokens = lz77Encode(input);
    const decoded = lz77Decode(tokens);
    assert.equal(decoded, input);
  });

  it("encodes and decodes longer text", () => {
    const input = "the cat sat on the mat and the cat sat again";
    const tokens = lz77Encode(input);
    const decoded = lz77Decode(tokens);
    assert.equal(decoded, input);
  });
});
