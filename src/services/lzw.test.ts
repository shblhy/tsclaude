import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lzwEncode, lzwDecode } from "./lzw.js";

describe("lzwEncode / lzwDecode", () => {
  it("encodes and decodes a simple string", () => {
    const input = "TOBEORNOTTOBEORTOBEORNOT";
    const codes = lzwEncode(input);
    const decoded = lzwDecode(codes);
    assert.equal(decoded, input);
  });

  it("encodes and decodes repeated pattern", () => {
    const input = "abababababab";
    const codes = lzwEncode(input);
    const decoded = lzwDecode(codes);
    assert.equal(decoded, input);
    // Compression: codes < characters in input
    assert.ok(codes.length < input.length);
  });

  it("handles empty string", () => {
    assert.deepEqual(lzwEncode(""), []);
    assert.equal(lzwDecode([]), "");
  });

  it("handles single character", () => {
    const codes = lzwEncode("a");
    assert.equal(lzwDecode(codes), "a");
  });

  it("handles all unique characters", () => {
    const input = "abcdefgh";
    const codes = lzwEncode(input);
    assert.equal(lzwDecode(codes), input);
  });

  it("round-trips text with spaces", () => {
    const input = "hello world hello world";
    const codes = lzwEncode(input);
    assert.equal(lzwDecode(codes), input);
  });
});
