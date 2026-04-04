import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isOuterplanar,
  outerplanarEdgeBound,
  maxOuterplanarEdges,
  isMaximalOuterplanar,
} from "./outerplanar_recognition.js";

describe("outerplanarEdgeBound", () => {
  it("allows 2n-3 edges for n>=3", () => {
    assert.equal(outerplanarEdgeBound(5, 7), true);  // 2*5-3=7
    assert.equal(outerplanarEdgeBound(5, 8), false);
  });

  it("allows any edges for n<=2", () => {
    assert.equal(outerplanarEdgeBound(2, 5), true);
    assert.equal(outerplanarEdgeBound(1, 0), true);
  });
});

describe("isOuterplanar", () => {
  it("recognizes triangle (K3) as outerplanar", () => {
    assert.equal(isOuterplanar({
      vertices: 3,
      edges: [[0,1],[1,2],[0,2]]
    }), true);
  });

  it("recognizes path graph as outerplanar", () => {
    assert.equal(isOuterplanar({
      vertices: 5,
      edges: [[0,1],[1,2],[2,3],[3,4]]
    }), true);
  });

  it("recognizes cycle C5 as outerplanar", () => {
    assert.equal(isOuterplanar({
      vertices: 5,
      edges: [[0,1],[1,2],[2,3],[3,4],[4,0]]
    }), true);
  });

  it("recognizes K4 as NOT outerplanar", () => {
    assert.equal(isOuterplanar({
      vertices: 4,
      edges: [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
    }), false);
  });

  it("recognizes K2,3 as NOT outerplanar", () => {
    // K2,3 with parts {0,1} and {2,3,4}
    assert.equal(isOuterplanar({
      vertices: 5,
      edges: [[0,2],[0,3],[0,4],[1,2],[1,3],[1,4]]
    }), false);
  });

  it("recognizes single vertex as outerplanar", () => {
    assert.equal(isOuterplanar({ vertices: 1, edges: [] }), true);
  });

  it("recognizes maximal outerplanar graph", () => {
    // Triangulated polygon: square with a diagonal
    assert.equal(isOuterplanar({
      vertices: 4,
      edges: [[0,1],[1,2],[2,3],[3,0],[0,2]]
    }), true);
  });
});

describe("maxOuterplanarEdges", () => {
  it("returns correct max edges", () => {
    assert.equal(maxOuterplanarEdges(3), 3);
    assert.equal(maxOuterplanarEdges(4), 5);
    assert.equal(maxOuterplanarEdges(5), 7);
    assert.equal(maxOuterplanarEdges(10), 17);
  });

  it("handles edge cases", () => {
    assert.equal(maxOuterplanarEdges(1), 0);
    assert.equal(maxOuterplanarEdges(2), 1);
  });
});

describe("isMaximalOuterplanar", () => {
  it("recognizes triangulated square as maximal", () => {
    assert.equal(isMaximalOuterplanar({
      vertices: 4,
      edges: [[0,1],[1,2],[2,3],[3,0],[0,2]]
    }), true);
  });

  it("cycle C4 is not maximal outerplanar", () => {
    assert.equal(isMaximalOuterplanar({
      vertices: 4,
      edges: [[0,1],[1,2],[2,3],[3,0]]
    }), false);
  });
});
