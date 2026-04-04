import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AhoCorasickDP } from "./aho_corasick_dp.js";

describe("AhoCorasickDP", () => {
  it("counts strings avoiding forbidden patterns", () => {
    // Count strings of length 3 over {a,b} that don't contain "ab"
    const ac = new AhoCorasickDP(["ab"], "ab");
    const count = ac.countStrings(3);
    // All 2^3=8 strings minus those containing "ab":
    // "ab?" = aba, abb → 2; "?ab" = aab → 1 (but bab doesn't contain ab... wait)
    // Strings with "ab": aab, aba, abb, bab? no: b-a-b no ab. bab: b,a,b → no "ab" substring
    // Actually: aab(yes), aba(yes), abb(yes), bab? no. Let me enumerate:
    // 8 strings: aaa,aab,aba,abb,baa,bab,bba,bbb
    // containing "ab": aab(has ab at [1,2]), aba(has ab at [0,1]), abb(has ab at [0,1])
    // bab: b,a,b - no "ab" as consecutive. Wait b-a: "ba" not "ab". a-b: but that's positions 1,2 = "ab"!
    // bab: b[0],a[1],b[2] → check [0,1]="ba" no; [1,2]="ab" YES!
    // So: aab, aba, abb, bab all contain "ab"
    // Also: aaa? no; baa? no; bba? no; bbb? no
    // Valid (no ab): aaa, baa, bba, bbb = 4
    assert.equal(count, 4);
  });

  it("counts strings over alphabet with no pattern", () => {
    // No forbidden pattern → all strings of length 2 over "ab" = 4
    const ac = new AhoCorasickDP([], "ab");
    const count = ac.countStrings(2);
    assert.equal(count, 4);
  });

  it("counts strings avoiding multiple patterns", () => {
    // Strings of length 4 over {0,1} avoiding "00" and "11"
    // Must alternate: 0101 or 1010 → 2 strings
    const ac = new AhoCorasickDP(["00", "11"], "01");
    const count = ac.countStrings(4);
    assert.equal(count, 2);
  });

  it("handles forbidden pattern longer than string", () => {
    // Pattern "abc" length 3; strings of length 2 → none can contain it → all 4 valid
    const ac = new AhoCorasickDP(["abc"], "ab");
    const count = ac.countStrings(2);
    assert.equal(count, 4);
  });

  it("handles single character forbidden pattern", () => {
    // Strings of length 3 over {a,b} avoiding 'b' → only "aaa" = 1
    const ac = new AhoCorasickDP(["b"], "ab");
    const count = ac.countStrings(3);
    assert.equal(count, 1);
  });
});
