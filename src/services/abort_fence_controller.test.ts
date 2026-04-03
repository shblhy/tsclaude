import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AbortFenceController } from "./abort_fence_controller.js";

describe("AbortFenceController", () => {
  it("creates root fence with non-aborted signal", () => {
    const fence = new AbortFenceController();
    assert.equal(fence.signal.aborted, false);
  });

  it("abortChild aborts only the child fence", () => {
    const parent = new AbortFenceController();
    const child = parent.createChildFence();
    child.abort();
    assert.equal(child.signal.aborted, true);
    assert.equal(parent.signal.aborted, false);
  });

  it("aborting parent propagates to child", () => {
    const parent = new AbortFenceController();
    const child = parent.createChildFence();
    parent.abort();
    assert.equal(parent.signal.aborted, true);
    assert.equal(child.signal.aborted, true);
  });

  it("abort reason is preserved", () => {
    const fence = new AbortFenceController();
    fence.abort("user_cancel");
    assert.equal(fence.signal.reason, "user_cancel");
  });

  it("createChildFence returns independent AbortFenceController", () => {
    const parent = new AbortFenceController();
    const c1 = parent.createChildFence();
    const c2 = parent.createChildFence();
    c1.abort();
    assert.equal(c1.signal.aborted, true);
    assert.equal(c2.signal.aborted, false);
  });

  it("isAborted reflects signal state", () => {
    const fence = new AbortFenceController();
    assert.equal(fence.isAborted, false);
    fence.abort();
    assert.equal(fence.isAborted, true);
  });

  it("three-level hierarchy: grandchild aborts independently", () => {
    const root = new AbortFenceController();
    const mid = root.createChildFence();
    const leaf = mid.createChildFence();
    leaf.abort("leaf_done");
    assert.equal(leaf.signal.aborted, true);
    assert.equal(mid.signal.aborted, false);
    assert.equal(root.signal.aborted, false);
  });

  it("mid-level abort propagates to leaf but not root", () => {
    const root = new AbortFenceController();
    const mid = root.createChildFence();
    const leaf = mid.createChildFence();
    mid.abort();
    assert.equal(leaf.signal.aborted, true);
    assert.equal(root.signal.aborted, false);
  });

  it("childCount tracks number of direct children", () => {
    const parent = new AbortFenceController();
    assert.equal(parent.childCount, 0);
    parent.createChildFence();
    parent.createChildFence();
    assert.equal(parent.childCount, 2);
  });

  it("already-aborted parent immediately aborts child", () => {
    const parent = new AbortFenceController();
    parent.abort("pre");
    const child = parent.createChildFence();
    assert.equal(child.signal.aborted, true);
  });
});
