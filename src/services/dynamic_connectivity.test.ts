import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DynamicConnectivity } from "./dynamic_connectivity.js";

describe("DynamicConnectivity", () => {
  it("connects two nodes and checks connectivity", () => {
    const dc = new DynamicConnectivity(5);
    assert.equal(dc.connected(0, 1), false);
    dc.addEdge(0, 1);
    assert.equal(dc.connected(0, 1), true);
  });

  it("transitive connectivity", () => {
    const dc = new DynamicConnectivity(5);
    dc.addEdge(0, 1);
    dc.addEdge(1, 2);
    assert.equal(dc.connected(0, 2), true);
    assert.equal(dc.connected(0, 3), false);
  });

  it("removes edge and updates connectivity", () => {
    const dc = new DynamicConnectivity(4);
    dc.addEdge(0, 1);
    dc.addEdge(1, 2);
    assert.equal(dc.connected(0, 2), true);
    dc.removeEdge(1, 2);
    assert.equal(dc.connected(0, 2), false);
    assert.equal(dc.connected(0, 1), true);
  });

  it("counts connected components", () => {
    const dc = new DynamicConnectivity(4);
    assert.equal(dc.componentCount(), 4);
    dc.addEdge(0, 1);
    assert.equal(dc.componentCount(), 3);
    dc.addEdge(2, 3);
    assert.equal(dc.componentCount(), 2);
    dc.addEdge(1, 2);
    assert.equal(dc.componentCount(), 1);
  });

  it("node is connected to itself", () => {
    const dc = new DynamicConnectivity(3);
    assert.equal(dc.connected(1, 1), true);
  });
});
