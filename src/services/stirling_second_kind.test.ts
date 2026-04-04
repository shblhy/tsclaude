import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StirlingSecondKind } from "./stirling_second_kind.js";

describe("StirlingSecondKind", () => {
  it("S(0,0) = 1", () => {
    const s = new StirlingSecondKind();
    assert.equal(s.compute(0, 0), 1);
  });

  it("S(n,0) = 0 for n>0", () => {
    const s = new StirlingSecondKind();
    assert.equal(s.compute(3, 0), 0);
  });

  it("S(n,n) = 1", () => {
    const s = new StirlingSecondKind();
    for (let n = 1; n <= 5; n++) {
      assert.equal(s.compute(n, n), 1);
    }
  });

  it("S(4,2) = 7", () => {
    const s = new StirlingSecondKind();
    assert.equal(s.compute(4, 2), 7);
  });

  it("S(5,3) = 25", () => {
    const s = new StirlingSecondKind();
    assert.equal(s.compute(5, 3), 25);
  });

  it("triangle row for n=4", () => {
    const s = new StirlingSecondKind();
    // S(4,0)..S(4,4) = 0,1,7,6,1
    assert.deepEqual(s.row(4), [0, 1, 7, 6, 1]);
  });
});
