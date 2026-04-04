import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BTreeBulkLoad } from "./b_tree_bulk_load.js";

describe("BTreeBulkLoad", () => {
  it("should bulk load sorted array", () => {
    const tree = new BTreeBulkLoad<number>(3);
    tree.bulkLoad([1, 2, 3, 4, 5, 6, 7]);
    assert.equal(tree.search(4), true);
    assert.equal(tree.search(8), false);
  });

  it("should search all loaded elements", () => {
    const tree = new BTreeBulkLoad<number>(2);
    const data = [10, 20, 30, 40, 50];
    tree.bulkLoad(data);
    for (const x of data) {
      assert.equal(tree.search(x), true);
    }
  });

  it("should insert after bulk load", () => {
    const tree = new BTreeBulkLoad<number>(3);
    tree.bulkLoad([1, 3, 5]);
    tree.insert(4);
    assert.equal(tree.search(4), true);
  });

  it("should return sorted keys", () => {
    const tree = new BTreeBulkLoad<number>(3);
    tree.bulkLoad([5, 1, 3, 2, 4]);
    assert.deepEqual(tree.toSortedArray(), [1, 2, 3, 4, 5]);
  });
});
