import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lz77Compress, lz77Decompress } from "./lempel_ziv.js";

describe("LempelZiv LZ77", () => {
  it("compresses and decompresses short string", () => {
    const input = "abcabc";
    const tokens = lz77Compress(input);
    const output = lz77Decompress(tokens);
    assert.equal(output, input);
  });

  it("compresses and decompresses repeated pattern", () => {
    const input = "aaaaaaaaaa";
    const tokens = lz77Compress(input);
    const output = lz77Decompress(tokens);
    assert.equal(output, input);
    // Should have fewer tokens than characters
    assert.ok(tokens.length < input.length);
  });

  it("compresses and decompresses random string", () => {
    const input = "the quick brown fox jumps over the lazy dog";
    const tokens = lz77Compress(input);
    const output = lz77Decompress(tokens);
    assert.equal(output, input);
  });

  it("handles empty string", () => {
    const tokens = lz77Compress("");
    const output = lz77Decompress(tokens);
    assert.equal(output, "");
    assert.equal(tokens.length, 0);
  });

  it("handles single character", () => {
    const tokens = lz77Compress("a");
    const output = lz77Decompress(tokens);
    assert.equal(output, "a");
  });
});
