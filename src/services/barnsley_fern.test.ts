import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { barnsleyFernPoints, barnsleyFernCustom, IFSTransform } from "./barnsley_fern.js";

describe("Barnsley Fern", () => {
  it("generates correct number of points", () => {
    const pts = barnsleyFernPoints(100);
    assert.equal(pts.length, 100);
  });

  it("all points are within expected bounds", () => {
    const pts = barnsleyFernPoints(500);
    for (const { x, y } of pts) {
      // Barnsley fern fits roughly in x:[-2.5, 2.5], y:[0, 10]
      assert.ok(x >= -3 && x <= 3, `x=${x} out of range`);
      assert.ok(y >= -0.5 && y <= 11, `y=${y} out of range`);
    }
  });

  it("custom IFS generates points", () => {
    const transforms: IFSTransform[] = [
      { a: 0, b: 0, c: 0, d: 0.16, e: 0, f: 0, prob: 0.01 },
      { a: 0.85, b: 0.04, c: -0.04, d: 0.85, e: 0, f: 1.6, prob: 0.85 },
      { a: 0.2, b: -0.26, c: 0.23, d: 0.22, e: 0, f: 1.6, prob: 0.07 },
      { a: -0.15, b: 0.28, c: 0.26, d: 0.24, e: 0, f: 0.44, prob: 0.07 },
    ];
    const pts = barnsleyFernCustom(transforms, 50);
    assert.equal(pts.length, 50);
  });

  it("points cluster in the fern shape (y mostly positive)", () => {
    const pts = barnsleyFernPoints(200);
    const posY = pts.filter(p => p.y > 0).length;
    // Most points should have positive y
    assert.ok(posY > 150);
  });
});
