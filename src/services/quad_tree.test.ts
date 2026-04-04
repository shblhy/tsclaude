import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { QuadTree, Rect } from "./quad_tree.js";

describe("QuadTree", () => {
  const bounds: Rect = { x: 0, y: 0, w: 100, h: 100 };

  it("inserts and queries points", () => {
    const qt = new QuadTree(bounds, 4);
    qt.insert({ x: 10, y: 10 });
    qt.insert({ x: 50, y: 50 });
    qt.insert({ x: 90, y: 90 });
    const found = qt.query({ x: 0, y: 0, w: 60, h: 60 });
    assert.ok(found.some((p) => p.x === 10 && p.y === 10));
    assert.ok(found.some((p) => p.x === 50 && p.y === 50));
    assert.ok(!found.some((p) => p.x === 90 && p.y === 90));
  });

  it("returns empty for empty region", () => {
    const qt = new QuadTree(bounds, 4);
    qt.insert({ x: 10, y: 10 });
    assert.equal(qt.query({ x: 80, y: 80, w: 10, h: 10 }).length, 0);
  });

  it("subdivides when capacity exceeded", () => {
    const qt = new QuadTree(bounds, 2);
    for (let i = 0; i < 10; i++) qt.insert({ x: i * 5, y: i * 5 });
    const all = qt.query(bounds);
    assert.equal(all.length, 10);
  });

  it("counts total points", () => {
    const qt = new QuadTree(bounds, 4);
    qt.insert({ x: 1, y: 1 });
    qt.insert({ x: 2, y: 2 });
    assert.equal(qt.size, 2);
  });
});
