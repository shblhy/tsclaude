import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CountMinSketch } from "./count_min_sketch.js";

describe("CountMinSketch", () => {
  it("estimates frequency of added items", () => {
    const cms = new CountMinSketch(4, 8);
    cms.add("apple");
    cms.add("apple");
    cms.add("apple");
    cms.add("banana");
    assert.ok(cms.estimate("apple") >= 3);
    assert.ok(cms.estimate("banana") >= 1);
  });

  it("returns 0 for unseen items", () => {
    const cms = new CountMinSketch(4, 8);
    assert.equal(cms.estimate("ghost"), 0);
  });

  it("never underestimates", () => {
    const cms = new CountMinSketch(5, 16);
    for (let i = 0; i < 100; i++) cms.add("hot");
    assert.ok(cms.estimate("hot") >= 100);
  });

  it("total count tracks additions", () => {
    const cms = new CountMinSketch(3, 8);
    cms.add("a");
    cms.add("b");
    cms.add("c");
    assert.equal(cms.totalCount, 3);
  });
});
