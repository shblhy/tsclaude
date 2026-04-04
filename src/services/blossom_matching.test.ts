import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generalMatching } from "./blossom_matching.js";

describe("generalMatching (Blossom)", () => {
  it("matches path graph of 4 nodes", () => {
    // 0-1-2-3: max matching size 2
    const match = generalMatching(4, [[0, 1], [1, 2], [2, 3]]);
    const size = match.filter((v) => v !== -1).length / 2;
    assert.equal(size, 2);
  });

  it("matches triangle (odd cycle)", () => {
    // 0-1-2-0: max matching size 1
    const match = generalMatching(3, [[0, 1], [1, 2], [0, 2]]);
    const size = match.filter((v) => v !== -1).length / 2;
    assert.equal(size, 1);
  });

  it("matches complete graph K4", () => {
    // K4: max matching size 2
    const match = generalMatching(4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]);
    const size = match.filter((v) => v !== -1).length / 2;
    assert.equal(size, 2);
  });

  it("matches single edge", () => {
    const match = generalMatching(2, [[0, 1]]);
    const size = match.filter((v) => v !== -1).length / 2;
    assert.equal(size, 1);
  });

  it("handles no edges", () => {
    const match = generalMatching(3, []);
    assert.deepEqual(match, [-1, -1, -1]);
  });
});
