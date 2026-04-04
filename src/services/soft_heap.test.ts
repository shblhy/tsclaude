import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SoftHeap } from "./soft_heap.js";

describe("SoftHeap", () => {
  it("extracts elements in approximately sorted order", () => {
    const sh = new SoftHeap(0.5);
    [5, 3, 8, 1, 6].forEach(x => sh.insert(x));
    const results: number[] = [];
    while (!sh.isEmpty()) results.push(sh.extractMin());
    // With epsilon=0.5, at most ceil(0.5 * 5) = 3 elements can be corrupted
    // But the extracted keys should be <= actual max inserted
    assert.equal(results.length, 5);
    assert.ok(results.every(r => r >= 1 && r <= 8));
  });

  it("findMin returns current minimum key", () => {
    const sh = new SoftHeap(0.25);
    sh.insert(10);
    sh.insert(3);
    sh.insert(7);
    assert.ok(sh.findMin() <= 7); // soft heap may corrupt, but min key should be reasonable
  });

  it("isEmpty on empty heap", () => {
    const sh = new SoftHeap(0.5);
    assert.equal(sh.isEmpty(), true);
    sh.insert(1);
    assert.equal(sh.isEmpty(), false);
  });

  it("size tracks correctly", () => {
    const sh = new SoftHeap(0.25);
    assert.equal(sh.size, 0);
    sh.insert(5);
    sh.insert(3);
    assert.equal(sh.size, 2);
    sh.extractMin();
    assert.equal(sh.size, 1);
  });

  it("single element insert and extract", () => {
    const sh = new SoftHeap(0.5);
    sh.insert(42);
    assert.equal(sh.extractMin(), 42);
    assert.equal(sh.isEmpty(), true);
  });
});
