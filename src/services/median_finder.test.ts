import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MedianFinder } from "./median_finder.ts";

describe("MedianFinder", () => {
  it("should find median of a stream", () => {
    const mf = new MedianFinder();
    mf.add(1); mf.add(2);
    assert.strictEqual(mf.median(), 1.5);
    mf.add(3);
    assert.strictEqual(mf.median(), 2);
  });

  it("should handle single element", () => {
    const mf = new MedianFinder();
    mf.add(5);
    assert.strictEqual(mf.median(), 5);
  });
});
