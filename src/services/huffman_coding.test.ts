import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildHuffmanTree, encodeText, decodeText } from "./huffman_coding.js";

describe("buildHuffmanTree", () => {
  it("returns codes for all characters", () => {
    const codes = buildHuffmanTree("aabbc");
    assert.ok("a" in codes);
    assert.ok("b" in codes);
    assert.ok("c" in codes);
  });

  it("frequent chars have shorter codes", () => {
    const codes = buildHuffmanTree("aaaabbc");
    assert.ok(codes["a"].length <= codes["c"].length);
  });

  it("single char gets code '0'", () => {
    const codes = buildHuffmanTree("aaaa");
    assert.equal(codes["a"], "0");
  });
});

describe("encodeText / decodeText", () => {
  it("roundtrip for simple string", () => {
    const text = "abracadabra";
    const codes = buildHuffmanTree(text);
    const encoded = encodeText(text, codes);
    assert.equal(typeof encoded, "string");
    assert.ok(encoded.length > 0);
    assert.equal(decodeText(encoded, codes), text);
  });

  it("roundtrip for uniform string", () => {
    const text = "aaaa";
    const codes = buildHuffmanTree(text);
    assert.equal(decodeText(encodeText(text, codes), codes), text);
  });
});
