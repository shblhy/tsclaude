import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PrioritySearchTree } from "./priority_search_tree.js";

describe("PrioritySearchTree", () => {
  const points = [
    { x: 1, y: 5 },
    { x: 3, y: 2 },
    { x: 5, y: 8 },
    { x: 7, y: 1 },
    { x: 9, y: 6 },
    { x: 2, y: 4 },
    { x: 4, y: 7 },
    { x: 6, y: 3 },
  ];

  it("finds all points in x-range [2,6] with y >= 3", () => {
    const pst = new PrioritySearchTree(points);
    const result = pst.query(2, 6, 3);
    // Points: (3,2)nope, (5,8)yes, (2,4)yes, (4,7)yes, (6,3)yes
    const xs = result.map((p) => p.x).sort((a, b) => a - b);
    assert.deepEqual(xs, [2, 4, 5, 6]);
  });

  it("returns empty for query with no matches", () => {
    const pst = new PrioritySearchTree(points);
    const result = pst.query(0, 0, 10);
    assert.deepEqual(result, []);
  });

  it("returns all points when range covers everything", () => {
    const pst = new PrioritySearchTree(points);
    const result = pst.query(-Infinity, Infinity, -Infinity);
    assert.equal(result.length, points.length);
  });

  it("handles single point", () => {
    const pst = new PrioritySearchTree([{ x: 3, y: 5 }]);
    assert.equal(pst.query(1, 5, 3).length, 1);
    assert.equal(pst.query(1, 5, 6).length, 0);
  });

  it("handles empty input", () => {
    const pst = new PrioritySearchTree([]);
    assert.deepEqual(pst.query(0, 10, 0), []);
  });

  it("returns points with y exactly equal to threshold", () => {
    const pst = new PrioritySearchTree(points);
    const result = pst.query(5, 9, 6);
    // (5,8)yes, (9,6)yes, (7,1)no
    const xs = result.map((p) => p.x).sort((a, b) => a - b);
    assert.deepEqual(xs, [5, 9]);
  });
});
