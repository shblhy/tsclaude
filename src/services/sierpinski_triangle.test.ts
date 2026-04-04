import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sierpinskiTriangle, isSierpinskiPoint, sierpinskiChaosGame } from "./sierpinski_triangle.js";

describe("Sierpinski Triangle", () => {
  it("generates correct number of cells for depth 0", () => {
    const grid = sierpinskiTriangle(0);
    assert.equal(grid.length, 1);
    assert.equal(grid[0], "*");
  });

  it("generates depth 1 pattern", () => {
    const grid = sierpinskiTriangle(1);
    assert.equal(grid.length, 2); // 2^1 = 2 rows
  });

  it("depth 2 has correct row count", () => {
    const grid = sierpinskiTriangle(2);
    assert.equal(grid.length, 4); // 2^2 = 4 rows
  });

  it("isSierpinskiPoint uses Pascal triangle rule", () => {
    // Row 0: [*]
    assert.equal(isSierpinskiPoint(0, 0), true);
    // Row 1: [*, *, *] but middle is empty
    assert.equal(isSierpinskiPoint(1, 0), true);
    assert.equal(isSierpinskiPoint(1, 1), true);
    // row 3, col 1 should be empty (binomial(3,1) mod 2 = 1... check properly)
  });

  it("chaos game produces points near triangle", () => {
    const points = sierpinskiChaosGame(100);
    assert.equal(points.length, 100);
    // All points should be within [0,1] range
    for (const { x, y } of points) {
      assert.ok(x >= 0 && x <= 1);
      assert.ok(y >= 0 && y <= 1);
    }
  });
});
