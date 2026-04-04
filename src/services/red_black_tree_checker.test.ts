import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RedBlackTreeChecker, RBNode, RBColor } from "./red_black_tree_checker.js";

describe("RedBlackTreeChecker", () => {
  const checker = new RedBlackTreeChecker();

  it("null tree is valid", () => {
    assert.equal(checker.isValid(null), true);
  });

  it("single black root is valid", () => {
    const root: RBNode = { value: 10, color: RBColor.Black, left: null, right: null };
    assert.equal(checker.isValid(root), true);
  });

  it("red root is invalid", () => {
    const root: RBNode = { value: 10, color: RBColor.Red, left: null, right: null };
    assert.equal(checker.isValid(root), false);
  });

  it("red node with red child is invalid", () => {
    const child: RBNode = { value: 5, color: RBColor.Red, left: null, right: null };
    const root: RBNode = { value: 10, color: RBColor.Red, left: child, right: null };
    assert.equal(checker.isValid(root), false);
  });

  it("valid two-level tree", () => {
    const left: RBNode = { value: 5, color: RBColor.Red, left: null, right: null };
    const right: RBNode = { value: 15, color: RBColor.Red, left: null, right: null };
    const root: RBNode = { value: 10, color: RBColor.Black, left, right };
    assert.equal(checker.isValid(root), true);
  });

  it("unequal black heights are invalid", () => {
    const left: RBNode = { value: 5, color: RBColor.Black, left: null, right: null };
    const root: RBNode = { value: 10, color: RBColor.Black, left, right: null };
    assert.equal(checker.isValid(root), false);
  });

  it("blackHeight returns correct count", () => {
    const left: RBNode = { value: 5, color: RBColor.Black, left: null, right: null };
    const right: RBNode = { value: 15, color: RBColor.Black, left: null, right: null };
    const root: RBNode = { value: 10, color: RBColor.Black, left, right };
    assert.equal(checker.blackHeight(root), 3);
  });
});
