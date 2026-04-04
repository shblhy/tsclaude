import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EditDistanceDP } from "./edit_distance_dp.js";

describe("EditDistanceDP", () => {
  it("distance between identical strings is 0", () => {
    const ed = new EditDistanceDP();
    assert.equal(ed.compute("abc", "abc"), 0);
  });

  it("distance kitten -> sitting = 3", () => {
    const ed = new EditDistanceDP();
    assert.equal(ed.compute("kitten", "sitting"), 3);
  });

  it("distance sunday -> saturday = 3", () => {
    const ed = new EditDistanceDP();
    assert.equal(ed.compute("sunday", "saturday"), 3);
  });

  it("empty string distance is length of other", () => {
    const ed = new EditDistanceDP();
    assert.equal(ed.compute("", "hello"), 5);
    assert.equal(ed.compute("world", ""), 5);
  });

  it("returns edit operations sequence", () => {
    const ed = new EditDistanceDP();
    const ops = ed.getOperations("abc", "ac");
    assert.ok(Array.isArray(ops));
    assert.ok(ops.length > 0);
  });

  it("custom costs for insert/delete/replace", () => {
    const ed = new EditDistanceDP(1, 1, 2);
    // With replace cost 2, substitution = 2 inserts+deletes
    assert.ok(ed.compute("a", "b") <= 2);
  });
});
