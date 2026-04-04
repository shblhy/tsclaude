import { strict as assert } from "assert";
import { test } from "node:test";
import { lz78Encode, lz78Decode } from "./lz78_compression.js";

test("lz78Encode/Decode: roundtrip simple string", () => {
  const input = "abcabcabc";
  const encoded = lz78Encode(input);
  const decoded = lz78Decode(encoded);
  assert.equal(decoded, input);
});

test("lz78Encode/Decode: roundtrip empty string", () => {
  const encoded = lz78Encode("");
  const decoded = lz78Decode(encoded);
  assert.equal(decoded, "");
});

test("lz78Encode/Decode: single character repeated", () => {
  const input = "aaaaaaaaaa";
  const encoded = lz78Encode(input);
  const decoded = lz78Decode(encoded);
  assert.equal(decoded, input);
});

test("lz78Encode/Decode: roundtrip sentence", () => {
  const input = "the quick brown fox jumps over the lazy dog";
  const encoded = lz78Encode(input);
  const decoded = lz78Decode(encoded);
  assert.equal(decoded, input);
});

test("lz78Encode: produces tokens as (index, char) pairs", () => {
  const tokens = lz78Encode("abc");
  // 'a' -> (0, 'a'), 'b' -> (0, 'b'), 'c' -> (0, 'c')
  assert.equal(tokens.length, 3);
  assert.deepEqual(tokens[0], [0, "a"]);
  assert.deepEqual(tokens[1], [0, "b"]);
  assert.deepEqual(tokens[2], [0, "c"]);
});

test("lz78Encode: compression efficiency for repeated patterns", () => {
  const input = "abababababababab";
  const tokens = lz78Encode(input);
  // Should encode fewer tokens than input length for repeated patterns
  assert.ok(tokens.length < input.length);
});

test("lz78Encode/Decode: binary-like string", () => {
  const input = "01010101001101100110";
  const encoded = lz78Encode(input);
  const decoded = lz78Decode(encoded);
  assert.equal(decoded, input);
});

test("lz78Encode/Decode: unicode string", () => {
  const input = "你好世界你好";
  const encoded = lz78Encode(input);
  const decoded = lz78Decode(encoded);
  assert.equal(decoded, input);
});
