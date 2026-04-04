import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FordFulkerson } from "./ford_fulkerson.js";

describe("FordFulkerson", () => {
  it("simple 4-node max flow", () => {
    // 0->1 cap=10, 0->2 cap=10, 1->3 cap=10, 2->3 cap=10, 1->2 cap=2
    const ff = new FordFulkerson(4);
    ff.addEdge(0, 1, 10);
    ff.addEdge(0, 2, 10);
    ff.addEdge(1, 3, 10);
    ff.addEdge(2, 3, 10);
    ff.addEdge(1, 2, 2);
    assert.equal(ff.maxFlow(0, 3), 20);
  });

  it("single path", () => {
    const ff = new FordFulkerson(3);
    ff.addEdge(0, 1, 5);
    ff.addEdge(1, 2, 3);
    assert.equal(ff.maxFlow(0, 2), 3);
  });

  it("no path returns 0", () => {
    const ff = new FordFulkerson(3);
    ff.addEdge(0, 1, 5);
    assert.equal(ff.maxFlow(0, 2), 0);
  });

  it("bottleneck is respected", () => {
    const ff = new FordFulkerson(4);
    ff.addEdge(0, 1, 100);
    ff.addEdge(1, 2, 1);
    ff.addEdge(2, 3, 100);
    assert.equal(ff.maxFlow(0, 3), 1);
  });
});
