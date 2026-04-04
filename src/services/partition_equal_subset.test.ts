import { strict as assert } from "assert";
import { test } from "node:test";
import { PartitionEqualSubset } from "./partition_equal_subset";

test("PartitionEqualSubset basic true", () => {
  const p = new PartitionEqualSubset([1, 5, 11, 5]);
  assert.equal(p.canPartition(), true);
});

test("PartitionEqualSubset basic false", () => {
  const p = new PartitionEqualSubset([1, 2, 3, 5]);
  assert.equal(p.canPartition(), false);
});

test("PartitionEqualSubset odd sum false", () => {
  const p = new PartitionEqualSubset([1, 2, 4]);
  assert.equal(p.canPartition(), false);
});

test("PartitionEqualSubset two equal elements", () => {
  const p = new PartitionEqualSubset([3, 3]);
  assert.equal(p.canPartition(), true);
});

test("PartitionEqualSubset single element", () => {
  const p = new PartitionEqualSubset([5]);
  assert.equal(p.canPartition(), false);
});

test("PartitionEqualSubset empty array", () => {
  const p = new PartitionEqualSubset([]);
  assert.equal(p.canPartition(), true);
});

test("PartitionEqualSubset larger example", () => {
  const p = new PartitionEqualSubset([1, 2, 3, 4, 5, 6, 7]);
  assert.equal(p.canPartition(), true); // sum=28, target=14
});

test("PartitionEqualSubset getPartition returns valid split", () => {
  const p = new PartitionEqualSubset([1, 5, 11, 5]);
  const parts = p.getPartition();
  assert.ok(parts !== null);
  const [a, b] = parts!;
  const sumA = a.reduce((s, x) => s + x, 0);
  const sumB = b.reduce((s, x) => s + x, 0);
  assert.equal(sumA, sumB);
});
