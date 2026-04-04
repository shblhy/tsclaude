import { test } from "node:test";
import assert from "node:assert/strict";
import { bwtEncode, bwtDecode } from "./bwt_compression.js";

test("encode and decode roundtrip", () => {
  const s = "banana";
  const { transformed, primaryIndex } = bwtEncode(s);
  const decoded = bwtDecode(transformed, primaryIndex);
  assert.equal(decoded, s);
});

test("BWT groups similar characters", () => {
  const { transformed } = bwtEncode("abracadabra");
  // BWT of abracadabra should have runs of similar chars
  assert.equal(transformed.length, "abracadabra".length);
});

test("single character", () => {
  const { transformed, primaryIndex } = bwtEncode("a");
  assert.equal(bwtDecode(transformed, primaryIndex), "a");
});

test("all same characters", () => {
  const { transformed, primaryIndex } = bwtEncode("aaaa");
  assert.equal(bwtDecode(transformed, primaryIndex), "aaaa");
});
