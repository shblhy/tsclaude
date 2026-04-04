import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { IncrementalSCC } from "./incremental_scc.js";

describe("IncrementalSCC", () => {
  it("should compute SCC count", () => {
    const scc = new IncrementalSCC(4);
    assert.equal(scc.sccCount(), 4);
    scc.addEdge(0, 1);
    scc.addEdge(1, 2);
    scc.addEdge(2, 0); // 0,1,2 form SCC
    // After adding cycle, rebuild SCC
    const count = scc.rebuildSCC();
    assert.equal(count, 2); // {0,1,2} and {3}
  });

  it("should identify same SCC nodes", () => {
    const scc = new IncrementalSCC(3);
    scc.addEdge(0, 1);
    scc.addEdge(1, 2);
    scc.addEdge(2, 0);
    scc.rebuildSCC();
    assert.equal(scc.sameComponent(0, 1), true);
    assert.equal(scc.sameComponent(0, 2), true);
  });

  it("should handle DAG (all SCCs are singletons)", () => {
    const scc = new IncrementalSCC(3);
    scc.addEdge(0, 1);
    scc.addEdge(1, 2);
    const count = scc.rebuildSCC();
    assert.equal(count, 3);
    assert.equal(scc.sameComponent(0, 1), false);
  });

  it("should handle self-loops", () => {
    const scc = new IncrementalSCC(2);
    scc.addEdge(0, 0); // self-loop
    const count = scc.rebuildSCC();
    assert.equal(count, 2);
  });
});
