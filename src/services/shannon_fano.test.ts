import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { shannonFanoEncode, shannonFanoDecode } from "./shannon_fano.js";

describe("ShannonFano", () => {
  it("encodes and decodes simple string", () => {
    const { codes, encoded } = shannonFanoEncode("aabbc");
    const decoded = shannonFanoDecode(encoded, codes);
    assert.equal(decoded, "aabbc");
  });

  it("assigns shorter codes to more frequent characters", () => {
    const { codes } = shannonFanoEncode("aaaabbc");
    // 'a' is most frequent, should have shortest code
    assert.ok(codes.get("a")!.length <= codes.get("b")!.length);
    assert.ok(codes.get("b")!.length <= codes.get("c")!.length);
  });

  it("all codes are prefix-free", () => {
    const { codes } = shannonFanoEncode("abcdefgh");
    const codeList = Array.from(codes.values());
    for (let i = 0; i < codeList.length; i++) {
      for (let j = 0; j < codeList.length; j++) {
        if (i !== j) {
          assert.ok(!codeList[i].startsWith(codeList[j]));
        }
      }
    }
  });

  it("handles single character string", () => {
    const { codes, encoded } = shannonFanoEncode("aaaa");
    const decoded = shannonFanoDecode(encoded, codes);
    assert.equal(decoded, "aaaa");
  });

  it("handles all unique characters", () => {
    const { codes, encoded } = shannonFanoEncode("abcd");
    const decoded = shannonFanoDecode(encoded, codes);
    assert.equal(decoded, "abcd");
    assert.equal(codes.size, 4);
  });
});
