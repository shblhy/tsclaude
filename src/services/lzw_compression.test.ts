import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lzwCompress, lzwDecompress } from "./lzw_compression.js";

describe("LZWCompression", () => {
  it("should compress and decompress simple string", () => {
    const input = "ABABABAB";
    const compressed = lzwCompress(input);
    const decompressed = lzwDecompress(compressed);
    assert.equal(decompressed, input);
  });

  it("should compress repetitive strings efficiently", () => {
    const input = "AAAAAAAAAA";
    const compressed = lzwCompress(input);
    const decompressed = lzwDecompress(compressed);
    assert.equal(decompressed, input);
    // Compressed should be shorter than original for repetitive data
    assert.ok(compressed.length < input.length);
  });

  it("should round-trip arbitrary text", () => {
    const input = "TOBEORNOTTOBEORTOBEORNOT";
    const compressed = lzwCompress(input);
    const decompressed = lzwDecompress(compressed);
    assert.equal(decompressed, input);
  });

  it("should handle single character", () => {
    const input = "A";
    const compressed = lzwCompress(input);
    const decompressed = lzwDecompress(compressed);
    assert.equal(decompressed, input);
  });

  it("should handle empty string", () => {
    const compressed = lzwCompress("");
    const decompressed = lzwDecompress(compressed);
    assert.equal(decompressed, "");
  });
});
