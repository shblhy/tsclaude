import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DebounceManager } from "./debounce_manager.js";

describe("DebounceManager", () => {
  it("在等待时间内只触发一次", async () => {
    let count = 0;
    const mgr = new DebounceManager();
    const fn = mgr.debounce("key1", () => { count++; }, 80);

    fn();
    fn();
    fn();
    await new Promise((r) => setTimeout(r, 120));
    assert.equal(count, 1);
  });

  it("超过等待时间后再次调用会触发", async () => {
    let count = 0;
    const mgr = new DebounceManager();
    const fn = mgr.debounce("key2", () => { count++; }, 50);

    fn();
    await new Promise((r) => setTimeout(r, 80));
    fn();
    await new Promise((r) => setTimeout(r, 80));
    assert.equal(count, 2);
  });

  it("cancel 取消等待中的调用", async () => {
    let count = 0;
    const mgr = new DebounceManager();
    const fn = mgr.debounce("key3", () => { count++; }, 80);

    fn();
    mgr.cancel("key3");
    await new Promise((r) => setTimeout(r, 120));
    assert.equal(count, 0);
  });

  it("flush 立即执行等待中的调用", async () => {
    let count = 0;
    const mgr = new DebounceManager();
    const fn = mgr.debounce("key4", () => { count++; }, 500);

    fn();
    assert.equal(count, 0);
    mgr.flush("key4");
    assert.equal(count, 1);
  });

  it("isPending 检测是否有待执行的调用", async () => {
    const mgr = new DebounceManager();
    const fn = mgr.debounce("key5", () => {}, 200);

    assert.equal(mgr.isPending("key5"), false);
    fn();
    assert.equal(mgr.isPending("key5"), true);
    await new Promise((r) => setTimeout(r, 250));
    assert.equal(mgr.isPending("key5"), false);
  });

  it("cancelAll 取消所有待执行调用", async () => {
    let count = 0;
    const mgr = new DebounceManager();
    const fn1 = mgr.debounce("a", () => { count++; }, 100);
    const fn2 = mgr.debounce("b", () => { count++; }, 100);

    fn1();
    fn2();
    mgr.cancelAll();
    await new Promise((r) => setTimeout(r, 150));
    assert.equal(count, 0);
  });

  it("不同 key 相互独立", async () => {
    const results: string[] = [];
    const mgr = new DebounceManager();
    const fn1 = mgr.debounce("x", () => { results.push("x"); }, 50);
    const fn2 = mgr.debounce("y", () => { results.push("y"); }, 50);

    fn1();
    fn2();
    await new Promise((r) => setTimeout(r, 100));
    assert.deepEqual(results.sort(), ["x", "y"]);
  });
});
