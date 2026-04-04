import { test } from "node:test";
import assert from "node:assert/strict";
import { deltaEncode, deltaDecode, deltaEncodeVarInt, deltaDecodeVarInt } from "./delta_encoding.js";

test("encode and decode roundtrip", () => {
  const data = [10, 13, 15, 20, 25, 26];
  const encoded = deltaEncode(data);
  const decoded = deltaDecode(encoded);
  assert.deepEqual(decoded, data);
});

test("delta encoding reduces variance", () => {
  const sorted = [100, 101, 103, 106];
  const encoded = deltaEncode(sorted);
  assert.equal(encoded[0], 100); // first value unchanged
  assert.equal(encoded[1], 1);
  assert.equal(encoded[2], 2);
  assert.equal(encoded[3], 3);
});

test("varint roundtrip", () => {
  const data = [1000, 1001, 1005, 1020];
  const bytes = deltaEncodeVarInt(data);
  const decoded = deltaDecodeVarInt(bytes);
  assert.deepEqual(decoded, data);
});

test("empty array", () => {
  assert.deepEqual(deltaEncode([]), []);
  assert.deepEqual(deltaDecode([]), []);
});
