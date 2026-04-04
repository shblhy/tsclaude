import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ListZipper,
  fromList,
  toList,
  goLeft,
  goRight,
  goLeftmost,
  goRightmost,
  replace,
  insert,
  delete_,
  focus,
} from "./zipper.js";

describe("ListZipper", () => {
  it("creates zipper from list focused on first element", () => {
    const z = fromList([1, 2, 3]);
    assert.ok(z !== null);
    assert.equal(focus(z!), 1);
  });

  it("returns null for empty list", () => {
    assert.equal(fromList([]), null);
  });

  it("converts back to list", () => {
    const z = fromList([10, 20, 30])!;
    assert.deepEqual(toList(z), [10, 20, 30]);
  });

  it("moves right", () => {
    const z = fromList([1, 2, 3])!;
    const z2 = goRight(z);
    assert.ok(z2 !== null);
    assert.equal(focus(z2!), 2);
  });

  it("moves left after going right", () => {
    const z = fromList([1, 2, 3])!;
    const z2 = goRight(z)!;
    const z3 = goLeft(z2);
    assert.ok(z3 !== null);
    assert.equal(focus(z3!), 1);
  });

  it("returns null when going right at end", () => {
    const z = fromList([1])!;
    assert.equal(goRight(z), null);
  });

  it("returns null when going left at start", () => {
    const z = fromList([1])!;
    assert.equal(goLeft(z), null);
  });

  it("goes to leftmost", () => {
    const z = fromList([1, 2, 3])!;
    const z2 = goRight(goRight(z)!)!;
    const z3 = goLeftmost(z2);
    assert.equal(focus(z3), 1);
  });

  it("goes to rightmost", () => {
    const z = fromList([1, 2, 3])!;
    const z2 = goRightmost(z);
    assert.equal(focus(z2), 3);
  });

  it("replaces focused element", () => {
    const z = fromList([1, 2, 3])!;
    const z2 = replace(z, 99);
    assert.deepEqual(toList(z2), [99, 2, 3]);
  });

  it("inserts element after focus", () => {
    const z = fromList([1, 3])!;
    const z2 = insert(z, 2);
    assert.deepEqual(toList(z2), [1, 2, 3]);
  });

  it("deletes focused element", () => {
    const z = fromList([1, 2, 3])!;
    const z2 = goRight(z)!;
    const z3 = delete_(z2);
    assert.ok(z3 !== null);
    assert.deepEqual(toList(z3!), [1, 3]);
  });
});
