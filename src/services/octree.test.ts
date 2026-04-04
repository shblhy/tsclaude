import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Octree, Point3D } from "./octree.js";

describe("Octree", () => {
  it("inserts and finds points", () => {
    const tree = new Octree({ x: 0, y: 0, z: 0 }, 100);
    tree.insert({ x: 10, y: 20, z: 30 });
    tree.insert({ x: -10, y: -20, z: 40 });
    assert.equal(tree.size(), 2);
  });

  it("range query returns points within box", () => {
    const tree = new Octree({ x: 0, y: 0, z: 0 }, 100);
    tree.insert({ x: 5, y: 5, z: 5 });
    tree.insert({ x: 50, y: 50, z: 50 });
    tree.insert({ x: -50, y: -50, z: -50 });
    const found = tree.queryRange({ x: 0, y: 0, z: 0 }, 20);
    assert.equal(found.length, 1);
    assert.deepEqual(found[0], { x: 5, y: 5, z: 5 });
  });

  it("nearest neighbor search", () => {
    const tree = new Octree({ x: 0, y: 0, z: 0 }, 100);
    tree.insert({ x: 1, y: 0, z: 0 });
    tree.insert({ x: 10, y: 0, z: 0 });
    tree.insert({ x: -5, y: 0, z: 0 });
    const nn = tree.nearest({ x: 2, y: 0, z: 0 });
    assert.ok(nn !== null);
    assert.deepEqual(nn, { x: 1, y: 0, z: 0 });
  });

  it("handles many points with subdivision", () => {
    const tree = new Octree({ x: 0, y: 0, z: 0 }, 100, 2);
    const points: Point3D[] = [];
    for (let i = 0; i < 20; i++) {
      const p = { x: i * 5 - 50, y: i * 3 - 30, z: i * 2 - 20 };
      points.push(p);
      tree.insert(p);
    }
    assert.equal(tree.size(), 20);
  });

  it("returns null nearest for empty tree", () => {
    const tree = new Octree({ x: 0, y: 0, z: 0 }, 100);
    assert.equal(tree.nearest({ x: 0, y: 0, z: 0 }), null);
  });
});
