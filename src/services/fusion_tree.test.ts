import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FusionTree } from "./fusion_tree.js";

describe("FusionTree", () => {
  it("inserts and contains elements", () => {
    const ft = new FusionTree();
    ft.insert(10);
    ft.insert(5);
    ft.insert(20);
    assert.equal(ft.contains(10), true);
    assert.equal(ft.contains(5), true);
    assert.equal(ft.contains(20), true);
    assert.equal(ft.contains(15), false);
  });

  it("finds predecessor", () => {
    const ft = new FusionTree();
    ft.insert(10);
    ft.insert(30);
    ft.insert(50);
    assert.equal(ft.predecessor(40), 30);
    assert.equal(ft.predecessor(15), 10);
    assert.equal(ft.predecessor(5), null);
  });

  it("finds successor", () => {
    const ft = new FusionTree();
    ft.insert(10);
    ft.insert(30);
    ft.insert(50);
    assert.equal(ft.successor(20), 30);
    assert.equal(ft.successor(35), 50);
    assert.equal(ft.successor(60), null);
  });

  it("deletes elements", () => {
    const ft = new FusionTree();
    ft.insert(10);
    ft.insert(30);
    ft.insert(50);
    ft.delete(30);
    assert.equal(ft.contains(30), false);
    assert.equal(ft.successor(10), 50);
  });

  it("handles sequential insertions", () => {
    const ft = new FusionTree();
    for (let i = 0; i < 20; i++) ft.insert(i * 3);
    assert.equal(ft.contains(0), true);
    assert.equal(ft.contains(57), true);
    assert.equal(ft.successor(10), 12);
    assert.equal(ft.predecessor(10), 9);
  });
});
