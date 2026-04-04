import { test } from "node:test";
import assert from "node:assert/strict";
import { rleEncode, rleDecode, rleEncodeBytes, rleDecodeBytes } from "./rle_advanced.js";

test("encode runs of same character", () => {
  const encoded = rleEncode("AAABBBCCDDDDEA");
  assert.deepEqual(encoded, [{val:"A",count:3},{val:"B",count:3},{val:"C",count:2},{val:"D",count:4},{val:"E",count:1},{val:"A",count:1}]);
});

test("decode restores original", () => {
  const original = "AAABBBCCDDDDEA";
  assert.equal(rleDecode(rleEncode(original)), original);
});

test("byte RLE roundtrip", () => {
  const data = new Uint8Array([1,1,1,2,2,3,3,3,3,4]);
  const encoded = rleEncodeBytes(data);
  const decoded = rleDecodeBytes(encoded);
  assert.deepEqual(Array.from(decoded), Array.from(data));
});

test("single element", () => {
  assert.equal(rleDecode(rleEncode("A")), "A");
});

test("all unique", () => {
  const s = "ABCDE";
  assert.equal(rleDecode(rleEncode(s)), s);
});
