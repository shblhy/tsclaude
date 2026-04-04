import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DSURollback } from "./dsu_rollback.js";

describe("DSURollback", () => {
  it("unions and finds components", () => {
    const dsu = new DSURollback(5);
    dsu.union(0, 1);
    dsu.union(2, 3);
    assert.equal(dsu.find(0), dsu.find(1));
    assert.equal(dsu.find(2), dsu.find(3));
    assert.notEqual(dsu.find(0), dsu.find(2));
    assert.notEqual(dsu.find(0), dsu.find(4));
  });

  it("rollbacks to previous state", () => {
    const dsu = new DSURollback(5);
    dsu.union(0, 1);
    const snap = dsu.save();
    dsu.union(2, 3);
    dsu.union(1, 2);
    // All 0-3 connected
    assert.equal(dsu.find(0), dsu.find(3));

    dsu.rollback(snap);
    // Only 0-1 connected, 2-3 separate
    assert.equal(dsu.find(0), dsu.find(1));
    assert.notEqual(dsu.find(0), dsu.find(2));
    assert.notEqual(dsu.find(2), dsu.find(3));
  });

  it("multiple rollback checkpoints", () => {
    const dsu = new DSURollback(6);
    const s0 = dsu.save();
    dsu.union(0, 1);
    const s1 = dsu.save();
    dsu.union(2, 3);
    const s2 = dsu.save();
    dsu.union(4, 5);

    dsu.rollback(s2);
    assert.equal(dsu.find(0), dsu.find(1));
    assert.equal(dsu.find(2), dsu.find(3));
    assert.notEqual(dsu.find(4), dsu.find(5));

    dsu.rollback(s1);
    assert.equal(dsu.find(0), dsu.find(1));
    assert.notEqual(dsu.find(2), dsu.find(3));

    dsu.rollback(s0);
    for (let i = 1; i < 6; i++) assert.notEqual(dsu.find(0), dsu.find(i));
  });

  it("tracks component count", () => {
    const dsu = new DSURollback(4);
    assert.equal(dsu.components(), 4);
    dsu.union(0, 1);
    assert.equal(dsu.components(), 3);
    const snap = dsu.save();
    dsu.union(2, 3);
    assert.equal(dsu.components(), 2);
    dsu.rollback(snap);
    assert.equal(dsu.components(), 3);
  });
});
