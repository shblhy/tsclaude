import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ParallelStreamDispatcher } from "./parallel_stream_dispatcher.js";

describe("ParallelStreamDispatcher", () => {
  it("registers a stream channel", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("tool-1");
    assert.equal(dispatcher.channelCount, 1);
  });

  it("dispatch sends chunk to correct channel handler", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("a");
    const received: string[] = [];
    dispatcher.subscribe("a", (chunk) => received.push(chunk));
    dispatcher.dispatch("a", "hello");
    assert.deepEqual(received, ["hello"]);
  });

  it("multiple channels receive only their own chunks", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("a");
    dispatcher.register("b");
    const ra: string[] = [];
    const rb: string[] = [];
    dispatcher.subscribe("a", (c) => ra.push(c));
    dispatcher.subscribe("b", (c) => rb.push(c));
    dispatcher.dispatch("a", "x");
    dispatcher.dispatch("b", "y");
    dispatcher.dispatch("a", "z");
    assert.deepEqual(ra, ["x", "z"]);
    assert.deepEqual(rb, ["y"]);
  });

  it("close marks channel as done", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("c");
    dispatcher.close("c");
    assert.equal(dispatcher.isClosed("c"), true);
  });

  it("dispatch to closed channel throws", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("c");
    dispatcher.close("c");
    assert.throws(() => dispatcher.dispatch("c", "late"), /closed/i);
  });

  it("allClosed returns true when every channel is closed", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("a");
    dispatcher.register("b");
    dispatcher.close("a");
    assert.equal(dispatcher.allClosed(), false);
    dispatcher.close("b");
    assert.equal(dispatcher.allClosed(), true);
  });

  it("onAllClosed callback fires when last channel closes", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("x");
    let called = false;
    dispatcher.onAllClosed(() => { called = true; });
    dispatcher.close("x");
    assert.equal(called, true);
  });

  it("totalChunks tracks all dispatched chunks", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("a");
    dispatcher.dispatch("a", "1");
    dispatcher.dispatch("a", "2");
    assert.equal(dispatcher.totalChunks, 2);
  });

  it("dispatch to unregistered channel throws", () => {
    const dispatcher = new ParallelStreamDispatcher();
    assert.throws(() => dispatcher.dispatch("ghost", "x"), /not registered/i);
  });

  it("unsubscribe stops handler from receiving chunks", () => {
    const dispatcher = new ParallelStreamDispatcher();
    dispatcher.register("a");
    const received: string[] = [];
    const unsub = dispatcher.subscribe("a", (c) => received.push(c));
    dispatcher.dispatch("a", "before");
    unsub();
    dispatcher.dispatch("a", "after");
    assert.deepEqual(received, ["before"]);
  });
});
