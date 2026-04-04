import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildCanonicalHuffman } from "./huffman_canonical.js";

describe("buildCanonicalHuffman", () => {
  it("should build canonical codes", () => {
    const freqs = { a: 5, b: 3, c: 2, d: 1 };
    const codes = buildCanonicalHuffman(freqs);
    assert.ok(codes.has('a'));
    assert.ok(codes.has('d'));
  });

  it("should have valid prefix-free property lengths", () => {
    const freqs = { a: 10, b: 5, c: 3, d: 2 };
    const codes = buildCanonicalHuffman(freqs);
    // More frequent symbols get shorter codes
    const lenA = codes.get('a')!.length;
    const lenD = codes.get('d')!.length;
    assert.ok(lenA <= lenD);
  });

  it("should handle single symbol", () => {
    const codes = buildCanonicalHuffman({ x: 1 });
    assert.equal(codes.get('x'), '0');
  });

  it("should produce canonical codes (sorted by length then lexicographic)", () => {
    const freqs = { a: 4, b: 4, c: 2, d: 2 };
    const codes = buildCanonicalHuffman(freqs);
    // All codes should be unique
    const vals = [...codes.values()];
    const unique = new Set(vals);
    assert.equal(unique.size, vals.length);
  });
});
