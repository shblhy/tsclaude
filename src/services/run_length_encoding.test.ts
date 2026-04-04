import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { rleEncode, rleDecode } from "./run_length_encoding.js";

describe("rleEncode", () => {
  it("encodes runs of repeated chars", () => {
    assert.equal(rleEncode("AAABBBCC"), "3A3B2C");
  });

  it("single chars have no count prefix", () => {
    assert.equal(rleEncode("ABCD"), "ABCD");
  });

  it("handles empty string", () => {
    assert.equal(rleEncode(""), "");
  });

  it("encodes mixed", () => {
    assert.equal(rleEncode("AABAA"), "2AB2A");
  });
});

describe("rleDecode", () => {
  it("decodes encoded string", () => {
    assert.equal(rleDecode("3A3B2C"), "AAABBBCC");
  });

  it("decodes single chars", () => {
    assert.equal(rleDecode("ABCD"), "ABCD");
  });

  it("roundtrip", () => {
    const text = "AAABBBCCDDDDEE";
    assert.equal(rleDecode(rleEncode(text)), text);
  });
});
