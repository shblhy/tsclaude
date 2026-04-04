import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KirchhoffMatrixTree } from "./kirchhoff_matrix_tree.js";

describe("KirchhoffMatrixTree", () => {
  it("should count spanning trees of K3 (complete graph on 3 nodes)", () => {
    // K3 has 3 spanning trees
    const k = new KirchhoffMatrixTree(3);
    k.addEdge(0, 1);
    k.addEdge(1, 2);
    k.addEdge(0, 2);
    assert.equal(k.countSpanningTrees(), 3);
  });

  it("should count spanning trees of K4 (complete graph on 4 nodes)", () => {
    // K4 has 16 spanning trees (Cayley's formula: 4^2 = 16)
    const k = new KirchhoffMatrixTree(4);
    k.addEdge(0, 1);
    k.addEdge(0, 2);
    k.addEdge(0, 3);
    k.addEdge(1, 2);
    k.addEdge(1, 3);
    k.addEdge(2, 3);
    assert.equal(k.countSpanningTrees(), 16);
  });

  it("should return 1 for a tree (single spanning tree)", () => {
    // A tree has exactly 1 spanning tree (itself)
    const k = new KirchhoffMatrixTree(4);
    k.addEdge(0, 1);
    k.addEdge(1, 2);
    k.addEdge(2, 3);
    assert.equal(k.countSpanningTrees(), 1);
  });

  it("should return 0 for disconnected graph", () => {
    const k = new KirchhoffMatrixTree(4);
    k.addEdge(0, 1);
    k.addEdge(2, 3);
    // Disconnected: no spanning tree possible
    assert.equal(k.countSpanningTrees(), 0);
  });

  it("should handle graph with parallel edges", () => {
    // Two nodes with 3 parallel edges have 3 spanning trees
    const k = new KirchhoffMatrixTree(2);
    k.addEdge(0, 1);
    k.addEdge(0, 1);
    k.addEdge(0, 1);
    assert.equal(k.countSpanningTrees(), 3);
  });

  it("should count spanning trees of path graph", () => {
    // Path graph always has exactly 1 spanning tree
    const k = new KirchhoffMatrixTree(5);
    k.addEdge(0, 1);
    k.addEdge(1, 2);
    k.addEdge(2, 3);
    k.addEdge(3, 4);
    assert.equal(k.countSpanningTrees(), 1);
  });

  it("should handle square graph with diagonal", () => {
    // Square 0-1-2-3-0 with diagonal 0-2: 4 spanning trees
    const k = new KirchhoffMatrixTree(4);
    k.addEdge(0, 1);
    k.addEdge(1, 2);
    k.addEdge(2, 3);
    k.addEdge(3, 0);
    k.addEdge(0, 2);
    assert.equal(k.countSpanningTrees(), 8);
  });
});
