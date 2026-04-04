import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lomutoPartition, hoarePartition, threeWayPartition, dutchFlagPartition } from "./lomuto_partition.js";

describe("lomutoPartition", () => {
  it("partitions array and returns pivot index", () => {
    const arr = [3, 8, 2, 5, 1, 4, 7, 6];
    const p = lomutoPartition(arr, 0, arr.length - 1);
    // All elements before p are <= arr[p], all after are > arr[p]
    for (let i = 0; i < p; i++) assert.ok(arr[i] <= arr[p]);
    for (let i = p + 1; i < arr.length; i++) assert.ok(arr[i] > arr[p]);
  });
});

describe("hoarePartition", () => {
  it("partitions correctly with all left <= pivot and all right >= pivot", () => {
    const arr = [5, 3, 8, 1, 9, 2, 7];
    const origPivot = arr[0];
    const p = hoarePartition(arr, 0, arr.length - 1);
    // Hoare's scheme: everything in [lo..p] <= pivot, [p+1..hi] >= pivot
    // where pivot is the original arr[lo]
    for (let i = 0; i <= p; i++) assert.ok(arr[i] <= origPivot, `arr[${i}]=${arr[i]} should be <= ${origPivot}`);
    for (let i = p + 1; i < arr.length; i++) assert.ok(arr[i] >= origPivot, `arr[${i}]=${arr[i]} should be >= ${origPivot}`);
  });
});

describe("threeWayPartition", () => {
  it("partitions into three regions", () => {
    const arr = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5];
    const [lt, gt] = threeWayPartition(arr, 0, arr.length - 1);
    const pivot = arr[lt];
    for (let i = 0; i < lt; i++) assert.ok(arr[i] < pivot);
    for (let i = lt; i <= gt; i++) assert.equal(arr[i], pivot);
    for (let i = gt + 1; i < arr.length; i++) assert.ok(arr[i] > pivot);
  });
});

describe("dutchFlagPartition", () => {
  it("sorts array of 0,1,2 in one pass", () => {
    const arr = [2, 0, 1, 2, 1, 0, 2, 0, 1];
    dutchFlagPartition(arr);
    assert.deepEqual(arr, [0, 0, 0, 1, 1, 1, 2, 2, 2]);
  });
});
