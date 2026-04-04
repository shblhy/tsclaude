import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hamiltonianPath, hamiltonianCycle } from "./hamiltonian_path.js";

describe("hamiltonianPath", () => {
  it("finds path in complete graph K3", () => {
    const path = hamiltonianPath(3, [[0, 1], [1, 2], [0, 2]]);
    assert.ok(path !== null);
    assert.equal(path!.length, 3);
    // All nodes visited
    assert.deepEqual([...path!].sort((a, b) => a - b), [0, 1, 2]);
  });

  it("finds path in path graph", () => {
    const path = hamiltonianPath(4, [[0, 1], [1, 2], [2, 3]]);
    assert.ok(path !== null);
    assert.equal(path!.length, 4);
  });

  it("returns null when no path exists", () => {
    // Node 3 is isolated
    const path = hamiltonianPath(4, [[0, 1], [1, 2], [0, 2]]);
    assert.equal(path, null);
  });
});

describe("hamiltonianCycle", () => {
  it("finds cycle in complete graph K4", () => {
    const cycle = hamiltonianCycle(4, [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]);
    assert.ok(cycle !== null);
    assert.equal(cycle!.length, 4);
  });

  it("finds cycle in cycle graph C4", () => {
    const cycle = hamiltonianCycle(4, [[0, 1], [1, 2], [2, 3], [3, 0]]);
    assert.ok(cycle !== null);
    assert.equal(cycle!.length, 4);
  });

  it("returns null when no Hamiltonian cycle", () => {
    // Path 0-1-2-3, no cycle back to start
    const cycle = hamiltonianCycle(4, [[0, 1], [1, 2], [2, 3]]);
    assert.equal(cycle, null);
  });
});
