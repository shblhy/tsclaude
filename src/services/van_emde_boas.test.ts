import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { VanEmdeBoasTree } from "./van_emde_boas.js";

describe("VanEmdeBoasTree", () => {
  it("insert and member check", () => {
    const veb = new VanEmdeBoasTree(16);
    veb.insert(3);
    veb.insert(7);
    assert.equal(veb.member(3), true);
    assert.equal(veb.member(5), false);
  });

  it("delete removes element", () => {
    const veb = new VanEmdeBoasTree(16);
    veb.insert(5);
    veb.delete(5);
    assert.equal(veb.member(5), false);
  });

  it("minimum returns smallest element", () => {
    const veb = new VanEmdeBoasTree(16);
    veb.insert(7);
    veb.insert(2);
    veb.insert(10);
    assert.equal(veb.minimum(), 2);
  });

  it("maximum returns largest element", () => {
    const veb = new VanEmdeBoasTree(16);
    veb.insert(3);
    veb.insert(15);
    veb.insert(9);
    assert.equal(veb.maximum(), 15);
  });

  it("successor returns next larger", () => {
    const veb = new VanEmdeBoasTree(16);
    veb.insert(2);
    veb.insert(5);
    veb.insert(11);
    assert.equal(veb.successor(5), 11);
    assert.equal(veb.successor(2), 5);
  });

  it("minimum on empty returns null", () => {
    const veb = new VanEmdeBoasTree(16);
    assert.equal(veb.minimum(), null);
  });
});
