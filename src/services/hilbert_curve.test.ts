import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hilbertD2XY, hilbertXY2D, hilbertCurvePoints } from "./hilbert_curve.js";

describe("Hilbert Curve", () => {
  it("converts d=0 to (0,0) for n=2", () => {
    const { x, y } = hilbertD2XY(2, 0);
    assert.equal(x, 0);
    assert.equal(y, 0);
  });

  it("converts coordinates back to d", () => {
    for (let d = 0; d < 4; d++) {
      const { x, y } = hilbertD2XY(2, d);
      assert.equal(hilbertXY2D(2, x, y), d);
    }
  });

  it("round-trip for n=4", () => {
    for (let d = 0; d < 16; d++) {
      const { x, y } = hilbertD2XY(4, d);
      assert.equal(hilbertXY2D(4, x, y), d);
    }
  });

  it("generates correct number of curve points", () => {
    const pts = hilbertCurvePoints(2);
    assert.equal(pts.length, 4);
    const pts2 = hilbertCurvePoints(4);
    assert.equal(pts2.length, 16);
  });

  it("all points are unique for n=4", () => {
    const pts = hilbertCurvePoints(4);
    const seen = new Set(pts.map(p => `${p.x},${p.y}`));
    assert.equal(seen.size, 16);
  });
});
