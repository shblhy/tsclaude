import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bwtEncode, bwtDecode } from "./burrows_wheeler.js";

describe("bwtEncode", () => {
  it("encodes 'banana' produces string and index", () => {
    const { encoded, index } = bwtEncode("banana");
    assert.ok(typeof encoded === "string");
    assert.equal(encoded.length, 6);
    assert.ok(typeof index === "number");
    assert.ok(index >= 0 && index < 6);
  });

  it("roundtrip encode/decode", () => {
    const text = "mississippi";
    const { encoded, index } = bwtEncode(text);
    assert.equal(bwtDecode(encoded, index), text);
  });

  it("roundtrip single char", () => {
    const { encoded, index } = bwtEncode("a");
    assert.equal(bwtDecode(encoded, index), "a");
  });
});

describe("bwtDecode", () => {
  it("decodes back to original", () => {
    const { encoded, index } = bwtEncode("abracadabra");
    assert.equal(bwtDecode(encoded, index), "abracadabra");
  });
});
