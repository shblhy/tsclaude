import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { arithmeticEncode, arithmeticDecode } from "./arithmetic_encoding.js";

describe("ArithmeticEncoding", () => {
  it("encodes and decodes simple string", () => {
    const text = "aab";
    const { value, model } = arithmeticEncode(text);
    const decoded = arithmeticDecode(value, model, text.length);
    assert.equal(decoded, text);
  });

  it("encodes and decodes longer string", () => {
    const text = "abracadabra";
    const { value, model } = arithmeticEncode(text);
    const decoded = arithmeticDecode(value, model, text.length);
    assert.equal(decoded, text);
  });

  it("handles single character repeated", () => {
    const text = "aaaa";
    const { value, model } = arithmeticEncode(text);
    const decoded = arithmeticDecode(value, model, text.length);
    assert.equal(decoded, text);
  });

  it("handles all unique characters", () => {
    const text = "abcd";
    const { value, model } = arithmeticEncode(text);
    const decoded = arithmeticDecode(value, model, text.length);
    assert.equal(decoded, text);
  });

  it("encoded value is between 0 and 1", () => {
    const { value } = arithmeticEncode("hello");
    assert.ok(value >= 0 && value < 1);
  });
});
