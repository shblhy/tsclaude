import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildHuffmanTree, getCodes } from "./huffman_coding.ts";

describe("huffmanCoding", () => {
  it("should build tree from frequencies", () => {
    const freq = new Map([["a", 5], ["b", 3], ["c", 2]]);
    const tree = buildHuffmanTree(freq);
    assert.ok(tree !== null);
  });

  it("should generate valid codes", () => {
    const freq = new Map([["a", 5], ["b", 3], ["c", 2]]);
    const tree = buildHuffmanTree(freq);
    const codes = getCodes(tree!);
    assert.ok(codes.has("a"));
    assert.ok(codes.has("b"));
    assert.ok(codes.has("c"));
    // a should have shorter code than c (higher frequency)
    assert.ok(codes.get("a")!.length <= codes.get("c")!.length);
  });

  it("should handle single symbol", () => {
    const freq = new Map([["x", 10]]);
    const tree = buildHuffmanTree(freq);
    const codes = getCodes(tree!);
    assert.strictEqual(codes.get("x"), "0");
  });
});
