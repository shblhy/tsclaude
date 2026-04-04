import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DisjointSetUnion } from "./disjoint_set_union.js";

describe("DisjointSetUnion", () => {
  it("initially each element is its own set", () => {
    const dsu = new DisjointSetUnion(5);
    assert.equal(dsu.find(0), 0);
    assert.equal(dsu.find(3), 3);
  });

  it("union merges two sets", () => {
    const dsu = new DisjointSetUnion(5);
    dsu.union(0, 1);
    assert.equal(dsu.find(0), dsu.find(1));
  });

  it("connected returns true for same set", () => {
    const dsu = new DisjointSetUnion(5);
    dsu.union(2, 3);
    assert.equal(dsu.connected(2, 3), true);
  });

  it("connected returns false for different sets", () => {
    const dsu = new DisjointSetUnion(5);
    assert.equal(dsu.connected(0, 4), false);
  });

  it("transitive union works", () => {
    const dsu = new DisjointSetUnion(5);
    dsu.union(0, 1);
    dsu.union(1, 2);
    assert.equal(dsu.connected(0, 2), true);
  });

  it("componentCount reflects merges", () => {
    const dsu = new DisjointSetUnion(4);
    assert.equal(dsu.componentCount(), 4);
    dsu.union(0, 1);
    assert.equal(dsu.componentCount(), 3);
    dsu.union(2, 3);
    assert.equal(dsu.componentCount(), 2);
    dsu.union(0, 2);
    assert.equal(dsu.componentCount(), 1);
  });
});
