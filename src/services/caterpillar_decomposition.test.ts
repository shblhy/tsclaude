import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CaterpillarDecomposition } from "./caterpillar_decomposition.js";

describe("CaterpillarDecomposition", () => {
  it("detects a caterpillar tree (path with leaves)", () => {
    // Path 1-2-3-4 with leaves 5,6 on node 2 and leaf 7 on node 3
    const cd = new CaterpillarDecomposition(7);
    cd.addEdge(1, 2); cd.addEdge(2, 3); cd.addEdge(3, 4);
    cd.addEdge(2, 5); cd.addEdge(2, 6); cd.addEdge(3, 7);
    assert.equal(cd.isCaterpillar(), true);
  });

  it("detects a non-caterpillar (spider with 3 legs)", () => {
    // Center 5, with legs 1-2-5, 3-4-5, 6-7-5
    // Remove leaves (1,3,6): remaining 2-5, 4-5, 7-5 => node 5 has degree 3 in spine
    const cd = new CaterpillarDecomposition(7);
    cd.addEdge(1, 2); cd.addEdge(2, 5);
    cd.addEdge(3, 4); cd.addEdge(4, 5);
    cd.addEdge(6, 7); cd.addEdge(7, 5);
    assert.equal(cd.isCaterpillar(), false);
  });

  it("simple path is a caterpillar", () => {
    const cd = new CaterpillarDecomposition(5);
    cd.addEdge(1,2); cd.addEdge(2,3); cd.addEdge(3,4); cd.addEdge(4,5);
    assert.equal(cd.isCaterpillar(), true);
  });

  it("star graph is a caterpillar", () => {
    const cd = new CaterpillarDecomposition(6);
    for (let i = 2; i <= 6; i++) cd.addEdge(1, i);
    assert.equal(cd.isCaterpillar(), true);
  });

  it("single node is caterpillar", () => {
    const cd = new CaterpillarDecomposition(1);
    assert.equal(cd.isCaterpillar(), true);
  });

  it("two nodes is caterpillar", () => {
    const cd = new CaterpillarDecomposition(2);
    cd.addEdge(1, 2);
    assert.equal(cd.isCaterpillar(), true);
  });

  it("spine nodes are identified correctly", () => {
    // 1-2-3-4 with leaf 5 on 2
    const cd = new CaterpillarDecomposition(5);
    cd.addEdge(1,2); cd.addEdge(2,3); cd.addEdge(3,4); cd.addEdge(2,5);
    assert.equal(cd.isCaterpillar(), true);
    const spine = cd.getSpine();
    // Spine must be a path
    assert.ok(spine.length >= 2);
  });

  it("H-graph IS a caterpillar (spine = 2-5)", () => {
    // 1-2-3 and 4-5-6 connected by edge 2-5
    // Leaves: 1,3,4,6 → spine = 2-5 (path)
    const cd = new CaterpillarDecomposition(6);
    cd.addEdge(1,2); cd.addEdge(2,3); cd.addEdge(4,5); cd.addEdge(5,6);
    cd.addEdge(2,5);
    assert.equal(cd.isCaterpillar(), true);
  });

  it("full ternary tree (depth 2) is NOT a caterpillar", () => {
    // Root 1 with children 2,3,4; each child has 2 leaf children
    // Remove leaves: 2,3,4 remain, all connected to 1 → node 1 has degree 3
    const cd = new CaterpillarDecomposition(10);
    cd.addEdge(1,2); cd.addEdge(1,3); cd.addEdge(1,4);
    cd.addEdge(2,5); cd.addEdge(2,6);
    cd.addEdge(3,7); cd.addEdge(3,8);
    cd.addEdge(4,9); cd.addEdge(4,10);
    assert.equal(cd.isCaterpillar(), false);
  });
});
