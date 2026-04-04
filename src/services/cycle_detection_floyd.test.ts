import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { floydCycleDetection } from "./cycle_detection_floyd.js";

describe("floydCycleDetection", () => {
  it("should detect cycle in linked list", () => {
    // sequence: 0->1->2->3->4->2 (cycle at 2)
    const next = (x: number) => [1, 2, 3, 4, 2][x];
    const result = floydCycleDetection(0, next);
    assert.equal(result.hasCycle, true);
    assert.equal(result.cycleStart, 2);
    assert.equal(result.cycleLength, 3);
  });

  it("should handle no cycle", () => {
    const result = floydCycleDetection(0, (x) => x < 4 ? x + 1 : -1, (x) => x === -1);
    assert.equal(result.hasCycle, false);
  });

  it("should detect simple 2-cycle", () => {
    const next = (x: number) => x === 0 ? 1 : 0;
    const result = floydCycleDetection(0, next);
    assert.equal(result.hasCycle, true);
    assert.equal(result.cycleLength, 2);
  });
});
