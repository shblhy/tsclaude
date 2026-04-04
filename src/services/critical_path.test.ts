import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CriticalPath } from "./critical_path.js";

describe("CriticalPath", () => {
  it("computes critical path in simple DAG", () => {
    // A->C (3), A->B (2), B->C (1) -> critical: A->C=3
    const cp = new CriticalPath();
    cp.addEdge("A", "B", 2);
    cp.addEdge("A", "C", 3);
    cp.addEdge("B", "C", 1);
    const { length, path } = cp.compute("A", "C");
    assert.equal(length, 3);
    assert.deepEqual(path, ["A", "C"]);
  });

  it("finds critical path with more stages", () => {
    const cp = new CriticalPath();
    cp.addEdge("S", "A", 1);
    cp.addEdge("S", "B", 4);
    cp.addEdge("A", "E", 6);
    cp.addEdge("B", "E", 2);
    // S->A->E = 7, S->B->E = 6 => critical = S->A->E
    const { length, path } = cp.compute("S", "E");
    assert.equal(length, 7);
    assert.deepEqual(path, ["S", "A", "E"]);
  });

  it("handles direct edge as critical path", () => {
    const cp = new CriticalPath();
    cp.addEdge("X", "Y", 10);
    const { length, path } = cp.compute("X", "Y");
    assert.equal(length, 10);
    assert.deepEqual(path, ["X", "Y"]);
  });

  it("returns early start times for all nodes", () => {
    const cp = new CriticalPath();
    cp.addEdge("S", "A", 2);
    cp.addEdge("S", "B", 5);
    cp.addEdge("A", "T", 3);
    cp.addEdge("B", "T", 1);
    const { earliestStart } = cp.compute("S", "T");
    assert.equal(earliestStart.get("S"), 0);
    assert.equal(earliestStart.get("A"), 2);
    assert.equal(earliestStart.get("B"), 5);
    assert.equal(earliestStart.get("T"), 6); // max(2+3, 5+1)=6
  });

  it("detects unreachable target", () => {
    const cp = new CriticalPath();
    cp.addEdge("A", "B", 1);
    const { length } = cp.compute("A", "Z");
    assert.equal(length, -Infinity);
  });
});
