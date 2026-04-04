import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { IncrementalConnectivity } from "./connectedcomponents_incremental.js";

describe("IncrementalConnectivity", () => {
  it("should track components as edges are added", () => {
    const ic = new IncrementalConnectivity(5);
    assert.equal(ic.components(), 5);
    ic.addEdge(0, 1);
    assert.equal(ic.components(), 4);
    ic.addEdge(2, 3);
    assert.equal(ic.components(), 3);
    ic.addEdge(1, 2);
    assert.equal(ic.components(), 2);
  });

  it("should check connectivity", () => {
    const ic = new IncrementalConnectivity(4);
    ic.addEdge(0, 1);
    ic.addEdge(2, 3);
    assert.equal(ic.connected(0, 1), true);
    assert.equal(ic.connected(0, 2), false);
    ic.addEdge(1, 2);
    assert.equal(ic.connected(0, 3), true);
  });

  it("should return component size", () => {
    const ic = new IncrementalConnectivity(4);
    ic.addEdge(0, 1);
    ic.addEdge(1, 2);
    assert.equal(ic.componentSize(0), 3);
    assert.equal(ic.componentSize(3), 1);
  });

  it("should handle duplicate edges", () => {
    const ic = new IncrementalConnectivity(3);
    ic.addEdge(0, 1);
    ic.addEdge(0, 1); // duplicate
    assert.equal(ic.components(), 2);
  });
});
