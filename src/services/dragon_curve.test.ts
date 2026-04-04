import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dragonCurveSequence, dragonCurvePoints, dragonFoldString } from "./dragon_curve.js";

describe("Dragon Curve", () => {
  it("fold string of order 1 is 'R'", () => {
    assert.equal(dragonFoldString(1), "R");
  });

  it("fold string of order 2 is 'RRL'", () => {
    assert.equal(dragonFoldString(2), "RRL");
  });

  it("fold string length is 2^n - 1", () => {
    for (let n = 1; n <= 6; n++) {
      assert.equal(dragonFoldString(n).length, (1 << n) - 1);
    }
  });

  it("generates sequence of turns", () => {
    const seq = dragonCurveSequence(3);
    assert.equal(seq.length, 7);
    assert.ok(seq.every(t => t === "R" || t === "L"));
  });

  it("generates points for order 1", () => {
    const pts = dragonCurvePoints(1);
    assert.equal(pts.length, 3); // start + 1 turn + end
  });

  it("all generated points are at integer-ish grid positions", () => {
    const pts = dragonCurvePoints(4);
    for (const p of pts) {
      assert.ok(Number.isInteger(Math.round(p.x)));
      assert.ok(Number.isInteger(Math.round(p.y)));
    }
  });
});
