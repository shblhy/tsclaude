import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FlowNetwork } from "./flow_network.js";

describe("FlowNetwork", () => {
  it("should compute max flow for simple network", () => {
    // s=0, t=3
    const net = new FlowNetwork(4);
    net.addEdge(0, 1, 10);
    net.addEdge(0, 2, 10);
    net.addEdge(1, 3, 10);
    net.addEdge(2, 3, 10);
    assert.equal(net.maxFlow(0, 3), 20);
  });

  it("should handle bottleneck edges", () => {
    const net = new FlowNetwork(4);
    net.addEdge(0, 1, 1000);
    net.addEdge(0, 2, 1000);
    net.addEdge(1, 2, 1);
    net.addEdge(1, 3, 1000);
    net.addEdge(2, 3, 1000);
    assert.equal(net.maxFlow(0, 3), 2000);
  });

  it("should return 0 for no path", () => {
    const net = new FlowNetwork(3);
    net.addEdge(0, 1, 5);
    // No edge from 1 or 0 to 2
    assert.equal(net.maxFlow(0, 2), 0);
  });

  it("should handle single edge", () => {
    const net = new FlowNetwork(2);
    net.addEdge(0, 1, 7);
    assert.equal(net.maxFlow(0, 1), 7);
  });

  it("should handle capacity constraints", () => {
    // Classic 6-node flow network
    const net = new FlowNetwork(6);
    net.addEdge(0, 1, 16);
    net.addEdge(0, 2, 13);
    net.addEdge(1, 2, 10);
    net.addEdge(1, 3, 12);
    net.addEdge(2, 1, 4);
    net.addEdge(2, 4, 14);
    net.addEdge(3, 2, 9);
    net.addEdge(3, 5, 20);
    net.addEdge(4, 3, 7);
    net.addEdge(4, 5, 4);
    assert.equal(net.maxFlow(0, 5), 23);
  });
});
