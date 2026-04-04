import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kosarajuSCC } from "./kosaraju_scc.js";

describe("kosarajuSCC", () => {
  it("finds SCCs in DAG (each node is own SCC)", () => {
    const sccs = kosarajuSCC(3, [[0, 1], [1, 2]]);
    assert.equal(sccs.length, 3);
    // Each SCC has one node
    sccs.forEach((scc) => assert.equal(scc.length, 1));
  });

  it("finds one SCC in strongly connected graph", () => {
    const sccs = kosarajuSCC(3, [[0, 1], [1, 2], [2, 0]]);
    assert.equal(sccs.length, 1);
    assert.equal(sccs[0].length, 3);
  });

  it("finds multiple SCCs in mixed graph", () => {
    // 0->1->2->0 (SCC), 2->3 (separate)
    const sccs = kosarajuSCC(4, [[0, 1], [1, 2], [2, 0], [2, 3]]);
    assert.equal(sccs.length, 2);
    const sizes = sccs.map((s) => s.length).sort((a, b) => a - b);
    assert.deepEqual(sizes, [1, 3]);
  });

  it("handles isolated nodes", () => {
    const sccs = kosarajuSCC(4, [[0, 1]]);
    assert.equal(sccs.length, 4);
  });

  it("handles empty graph", () => {
    const sccs = kosarajuSCC(3, []);
    assert.equal(sccs.length, 3);
  });
});
