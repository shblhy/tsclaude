import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SlidingWindowCounter } from "./sliding_window_counter.js";

describe("SlidingWindowCounter", () => {
  it("初始计数为 0", () => {
    const counter = new SlidingWindowCounter(1000);
    assert.equal(counter.count(), 0);
  });

  it("increment 后计数增加", () => {
    const counter = new SlidingWindowCounter(1000);
    counter.increment();
    counter.increment();
    counter.increment();
    assert.equal(counter.count(), 3);
  });

  it("超出窗口的事件不计入", async () => {
    const counter = new SlidingWindowCounter(100);
    counter.increment();
    counter.increment();
    await new Promise((r) => setTimeout(r, 150));
    counter.increment();
    assert.equal(counter.count(), 1);
  });

  it("窗口内的事件全部计入", async () => {
    const counter = new SlidingWindowCounter(200);
    counter.increment();
    await new Promise((r) => setTimeout(r, 50));
    counter.increment();
    await new Promise((r) => setTimeout(r, 50));
    counter.increment();
    assert.equal(counter.count(), 3);
  });

  it("reset 后计数归零", () => {
    const counter = new SlidingWindowCounter(1000);
    counter.increment();
    counter.increment();
    counter.reset();
    assert.equal(counter.count(), 0);
  });

  it("increment 支持自定义增量", () => {
    const counter = new SlidingWindowCounter(1000);
    counter.increment(5);
    counter.increment(3);
    assert.equal(counter.count(), 8);
  });

  it("isExceeding 判断是否超过阈值", () => {
    const counter = new SlidingWindowCounter(1000);
    counter.increment();
    counter.increment();
    counter.increment();
    assert.equal(counter.isExceeding(2), true);
    assert.equal(counter.isExceeding(3), false);
    assert.equal(counter.isExceeding(4), false);
  });
});
