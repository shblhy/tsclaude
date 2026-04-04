import { test } from "node:test";
import assert from "node:assert/strict";
import { LinkCutTree } from "./lct_link_cut.js";

test("link and connected check", () => {
  const lct = new LinkCutTree(5);
  assert.ok(!lct.connected(0, 1));
  lct.link(0, 1);
  assert.ok(lct.connected(0, 1));
  assert.ok(!lct.connected(0, 2));
});

test("path sum after links", () => {
  const lct = new LinkCutTree(4, [10, 20, 30, 40]);
  lct.link(0, 1);
  lct.link(1, 2);
  lct.link(2, 3);
  assert.strictEqual(lct.pathSum(0, 3), 100); // 10+20+30+40
  assert.strictEqual(lct.pathSum(0, 2), 60);  // 10+20+30
});

test("cut disconnects nodes", () => {
  const lct = new LinkCutTree(3);
  lct.link(0, 1);
  lct.link(1, 2);
  assert.ok(lct.connected(0, 2));
  lct.cut(0, 1);
  assert.ok(!lct.connected(0, 2));
  assert.ok(lct.connected(1, 2));
});

test("update node value", () => {
  const lct = new LinkCutTree(3, [1, 2, 3]);
  lct.link(0, 1);
  lct.link(1, 2);
  lct.update(1, 10);
  assert.strictEqual(lct.pathSum(0, 2), 14); // 1+10+3
});
