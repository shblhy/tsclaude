import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FingerTree } from "./finger_tree.js";

describe("FingerTree", () => {
  it("pushes front and back", () => {
    const ft = new FingerTree<number>();
    ft.pushBack(1);
    ft.pushBack(2);
    ft.pushBack(3);
    ft.pushFront(0);
    assert.equal(ft.size(), 4);
  });

  it("pops front and back", () => {
    const ft = new FingerTree<number>();
    ft.pushBack(1);
    ft.pushBack(2);
    ft.pushBack(3);
    assert.equal(ft.popFront(), 1);
    assert.equal(ft.popBack(), 3);
    assert.equal(ft.size(), 1);
  });

  it("peeks front and back", () => {
    const ft = new FingerTree<number>();
    ft.pushBack(10);
    ft.pushBack(20);
    ft.pushBack(30);
    assert.equal(ft.peekFront(), 10);
    assert.equal(ft.peekBack(), 30);
  });

  it("converts to array", () => {
    const ft = new FingerTree<number>();
    for (let i = 1; i <= 5; i++) ft.pushBack(i);
    assert.deepEqual(ft.toArray(), [1, 2, 3, 4, 5]);
  });

  it("concatenates two trees", () => {
    const ft1 = new FingerTree<number>();
    const ft2 = new FingerTree<number>();
    for (let i = 1; i <= 3; i++) ft1.pushBack(i);
    for (let i = 4; i <= 6; i++) ft2.pushBack(i);
    const merged = ft1.concat(ft2);
    assert.deepEqual(merged.toArray(), [1, 2, 3, 4, 5, 6]);
  });

  it("splits tree at index", () => {
    const ft = new FingerTree<number>();
    for (let i = 1; i <= 6; i++) ft.pushBack(i);
    const [left, right] = ft.split(3);
    assert.deepEqual(left.toArray(), [1, 2, 3]);
    assert.deepEqual(right.toArray(), [4, 5, 6]);
  });
});
