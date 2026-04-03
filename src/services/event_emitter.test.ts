import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TypedEventEmitter } from "./event_emitter.js";

describe("TypedEventEmitter", () => {
  it("on 注册监听器，emit 触发事件", () => {
    const emitter = new TypedEventEmitter<{ greet: string }>();
    const received: string[] = [];
    emitter.on("greet", (msg) => received.push(msg));
    emitter.emit("greet", "hello");
    emitter.emit("greet", "world");
    assert.deepEqual(received, ["hello", "world"]);
  });

  it("once 只触发一次", () => {
    const emitter = new TypedEventEmitter<{ ping: number }>();
    let count = 0;
    emitter.once("ping", () => count++);
    emitter.emit("ping", 1);
    emitter.emit("ping", 2);
    assert.equal(count, 1);
  });

  it("off 移除监听器", () => {
    const emitter = new TypedEventEmitter<{ msg: string }>();
    const received: string[] = [];
    const handler = (msg: string) => received.push(msg);
    emitter.on("msg", handler);
    emitter.emit("msg", "first");
    emitter.off("msg", handler);
    emitter.emit("msg", "second");
    assert.deepEqual(received, ["first"]);
  });

  it("多个监听器同一事件都会触发", () => {
    const emitter = new TypedEventEmitter<{ data: number }>();
    const results: number[] = [];
    emitter.on("data", (n) => results.push(n * 2));
    emitter.on("data", (n) => results.push(n * 3));
    emitter.emit("data", 5);
    assert.deepEqual(results, [10, 15]);
  });

  it("listenerCount 返回正确数量", () => {
    const emitter = new TypedEventEmitter<{ x: void }>();
    assert.equal(emitter.listenerCount("x"), 0);
    emitter.on("x", () => {});
    emitter.on("x", () => {});
    assert.equal(emitter.listenerCount("x"), 2);
  });

  it("removeAllListeners 移除所有监听器", () => {
    const emitter = new TypedEventEmitter<{ a: void; b: void }>();
    let countA = 0, countB = 0;
    emitter.on("a", () => countA++);
    emitter.on("b", () => countB++);
    emitter.removeAllListeners("a");
    emitter.emit("a", undefined);
    emitter.emit("b", undefined);
    assert.equal(countA, 0);
    assert.equal(countB, 1);
  });

  it("removeAllListeners 不传参移除全部事件监听器", () => {
    const emitter = new TypedEventEmitter<{ x: void; y: void }>();
    let countX = 0, countY = 0;
    emitter.on("x", () => countX++);
    emitter.on("y", () => countY++);
    emitter.removeAllListeners();
    emitter.emit("x", undefined);
    emitter.emit("y", undefined);
    assert.equal(countX, 0);
    assert.equal(countY, 0);
  });

  it("eventNames 返回所有已注册事件名", () => {
    const emitter = new TypedEventEmitter<{ click: void; hover: void }>();
    emitter.on("click", () => {});
    emitter.on("hover", () => {});
    const names = emitter.eventNames().sort();
    assert.deepEqual(names, ["click", "hover"]);
  });
});
