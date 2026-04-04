import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RTree } from "./r_tree.js";

describe("RTree", () => {
  it("inserts and searches overlapping rectangles", () => {
    const rt = new RTree<string>();
    rt.insert({ minX:0, minY:0, maxX:2, maxY:2 }, "A");
    rt.insert({ minX:1, minY:1, maxX:3, maxY:3 }, "B");
    rt.insert({ minX:5, minY:5, maxX:7, maxY:7 }, "C");
    const results = rt.search({ minX:0.5, minY:0.5, maxX:2.5, maxY:2.5 });
    assert.ok(results.includes("A"));
    assert.ok(results.includes("B"));
    assert.ok(!results.includes("C"));
  });

  it("point query", () => {
    const rt = new RTree<number>();
    rt.insert({ minX:0, minY:0, maxX:10, maxY:10 }, 1);
    rt.insert({ minX:5, minY:5, maxX:15, maxY:15 }, 2);
    const pt = rt.search({ minX:6, minY:6, maxX:6, maxY:6 });
    assert.deepEqual(pt.sort(), [1, 2]);
  });

  it("no results when no overlap", () => {
    const rt = new RTree<string>();
    rt.insert({ minX:0, minY:0, maxX:1, maxY:1 }, "X");
    const r = rt.search({ minX:10, minY:10, maxX:11, maxY:11 });
    assert.deepEqual(r, []);
  });

  it("handles many inserts triggering splits", () => {
    const rt = new RTree<number>(4);
    for (let i = 0; i < 20; i++) {
      rt.insert({ minX:i, minY:i, maxX:i+1, maxY:i+1 }, i);
    }
    const r = rt.search({ minX:5, minY:5, maxX:10, maxY:10 });
    for (const v of [5,6,7,8,9,10]) assert.ok(r.includes(v));
  });

  it("exact match returns single result", () => {
    const rt = new RTree<string>();
    rt.insert({ minX:2, minY:2, maxX:4, maxY:4 }, "exact");
    const r = rt.search({ minX:2, minY:2, maxX:4, maxY:4 });
    assert.deepEqual(r, ["exact"]);
  });
});
