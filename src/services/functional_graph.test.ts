import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FunctionalGraph } from "./functional_graph.js";

describe("FunctionalGraph", () => {
  it("should find cycles", () => {
    // f = [1,2,3,1] -> 0->1->2->3->1 (cycle: 1,2,3)
    const fg = new FunctionalGraph([1, 2, 3, 1]);
    const cycles = fg.findCycles();
    assert.equal(cycles.length, 1);
    assert.equal(cycles[0].length, 3);
  });

  it("should detect rho-shaped structure", () => {
    // f = [1,2,0,4,3] -> 0->1->2->0 (cycle), 3->4->3 (cycle)
    const fg = new FunctionalGraph([1, 2, 0, 4, 3]);
    const cycles = fg.findCycles();
    assert.equal(cycles.length, 2);
  });

  it("should compute kth iterate", () => {
    // f = [1,2,3,0] (cycle)
    const fg = new FunctionalGraph([1, 2, 3, 0]);
    assert.equal(fg.kthIterate(0, 4), 0); // 4 steps back to 0
    assert.equal(fg.kthIterate(0, 1), 1); // 1 step: 0->1
  });

  it("should find rho length (tail + cycle)", () => {
    // f = [1,2,3,1] -> tail from 0 has length 1, cycle length 3
    const fg = new FunctionalGraph([1, 2, 3, 1]);
    const info = fg.nodeInfo(0);
    assert.equal(info.tailLength, 1);
    assert.equal(info.cycleLength, 3);
  });
});
