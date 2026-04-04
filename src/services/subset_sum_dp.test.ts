import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SubsetSumDP } from "./subset_sum_dp.js";

describe("SubsetSumDP", () => {
  it("finds if subset sums to target", () => {
    const ss = new SubsetSumDP([3, 1, 4, 1, 5, 9]);
    assert.equal(ss.canAchieve(10), true);
    assert.equal(ss.canAchieve(7), true);
    assert.equal(ss.canAchieve(24), false);
  });

  it("handles empty set", () => {
    const ss = new SubsetSumDP([]);
    assert.equal(ss.canAchieve(0), true);
    assert.equal(ss.canAchieve(1), false);
  });

  it("count number of subsets summing to target", () => {
    const ss = new SubsetSumDP([1, 2, 3]);
    // subsets summing to 3: {3}, {1,2} => 2
    assert.equal(ss.countSubsets(3), 2);
  });

  it("finds actual subset", () => {
    const ss = new SubsetSumDP([3, 1, 4, 2]);
    const subset = ss.findSubset(6);
    assert.ok(subset !== null);
    assert.equal(subset!.reduce((a, b) => a + b, 0), 6);
  });

  it("returns null when no subset exists", () => {
    const ss = new SubsetSumDP([2, 4, 6]);
    assert.equal(ss.findSubset(3), null);
  });
});
