import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DisjointSet } from "./disjoint_set.ts";

describe("DisjointSet", () => {
  it("should union and find components", () => {
    const ds = new DisjointSet(5);
    ds.union(0, 1);
    ds.union(2, 3);
    assert.strictEqual(ds.find(0), ds.find(1));
    assert.notStrictEqual(ds.find(0), ds.find(2));
  });

  it("should detect connected components", () => {
    const ds = new DisjointSet(4);
    ds.union(0, 1);
    ds.union(1, 2);
    assert.strictEqual(ds.connected(0, 2), true);
    assert.strictEqual(ds.connected(0, 3), false);
  });

  it("should count components", () => {
    const ds = new DisjointSet(4);
    assert.strictEqual(ds.componentCount, 4);
    ds.union(0, 1);
    assert.strictEqual(ds.componentCount, 3);
  });
});
