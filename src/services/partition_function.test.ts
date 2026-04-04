import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { partitionCount, partitionCountMod, partitionsIntoKParts } from "./partition_function.js";

describe("PartitionFunction", () => {
  it("counts integer partitions", () => {
    // p(n) = number of ways to write n as sum of positive integers
    assert.equal(partitionCount(0), 1); // empty partition
    assert.equal(partitionCount(1), 1); // {1}
    assert.equal(partitionCount(2), 2); // {2},{1+1}
    assert.equal(partitionCount(3), 3); // {3},{2+1},{1+1+1}
    assert.equal(partitionCount(4), 5); // {4},{3+1},{2+2},{2+1+1},{1+1+1+1}
    assert.equal(partitionCount(5), 7);
    assert.equal(partitionCount(10), 42);
  });

  it("counts partitions modulo prime", () => {
    const MOD = 1000000007;
    assert.equal(partitionCountMod(10, MOD), 42);
    assert.equal(partitionCountMod(20, MOD), 627);
  });

  it("counts partitions into exactly k parts", () => {
    // p(n, k) = partitions of n into exactly k parts
    assert.equal(partitionsIntoKParts(4, 1), 1);  // {4}
    assert.equal(partitionsIntoKParts(4, 2), 2);  // {3+1},{2+2}
    assert.equal(partitionsIntoKParts(4, 3), 1);  // {2+1+1}
    assert.equal(partitionsIntoKParts(4, 4), 1);  // {1+1+1+1}
    assert.equal(partitionsIntoKParts(5, 2), 2);  // {4+1},{3+2}
    assert.equal(partitionsIntoKParts(6, 3), 3);  // {4+1+1},{3+2+1},{2+2+2}
  });
});
