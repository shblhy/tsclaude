import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PersistentArray } from "./persistent_array.js";

describe("PersistentArray", () => {
  it("should create array from initial values", () => {
    const arr = PersistentArray.from([1, 2, 3, 4, 5]);
    assert.equal(arr.get(0), 1);
    assert.equal(arr.get(2), 3);
    assert.equal(arr.get(4), 5);
  });

  it("should return new version on set", () => {
    const v0 = PersistentArray.from([1, 2, 3]);
    const v1 = v0.set(1, 99);
    assert.equal(v0.get(1), 2); // original unchanged
    assert.equal(v1.get(1), 99); // new version updated
  });

  it("should support multiple versions", () => {
    const v0 = PersistentArray.from([10, 20, 30]);
    const v1 = v0.set(0, 100);
    const v2 = v1.set(2, 300);
    assert.equal(v0.get(0), 10);
    assert.equal(v1.get(0), 100);
    assert.equal(v2.get(0), 100);
    assert.equal(v2.get(2), 300);
    assert.equal(v0.get(2), 30);
  });

  it("should return correct length", () => {
    const arr = PersistentArray.from([1, 2, 3, 4]);
    assert.equal(arr.length, 4);
  });

  it("should preserve all elements on single update", () => {
    const v0 = PersistentArray.from([5, 10, 15, 20]);
    const v1 = v0.set(2, 99);
    assert.equal(v1.get(0), 5);
    assert.equal(v1.get(1), 10);
    assert.equal(v1.get(2), 99);
    assert.equal(v1.get(3), 20);
  });
});
