import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StreamMuxer } from "./stream_muxer.js";

describe("StreamMuxer", () => {
  it("addSource registers a named source", () => {
    const mux = new StreamMuxer<string>();
    mux.addSource("a");
    assert.equal(mux.sourceCount, 1);
  });

  it("push emits tagged events from named source", () => {
    const mux = new StreamMuxer<string>();
    mux.addSource("worker1");
    const received: { source: string; data: string }[] = [];
    mux.onEvent((e) => received.push(e));
    mux.push("worker1", "hello");
    assert.equal(received.length, 1);
    assert.equal(received[0].source, "worker1");
    assert.equal(received[0].data, "hello");
  });

  it("events from multiple sources are interleaved in arrival order", () => {
    const mux = new StreamMuxer<number>();
    mux.addSource("a");
    mux.addSource("b");
    const received: string[] = [];
    mux.onEvent((e) => received.push(`${e.source}:${e.data}`));
    mux.push("a", 1);
    mux.push("b", 2);
    mux.push("a", 3);
    assert.deepEqual(received, ["a:1", "b:2", "a:3"]);
  });

  it("closeSource marks source as done", () => {
    const mux = new StreamMuxer<string>();
    mux.addSource("s1");
    mux.closeSource("s1");
    assert.equal(mux.isSourceClosed("s1"), true);
  });

  it("isComplete returns true when all sources are closed", () => {
    const mux = new StreamMuxer<string>();
    mux.addSource("a");
    mux.addSource("b");
    mux.closeSource("a");
    assert.equal(mux.isComplete(), false);
    mux.closeSource("b");
    assert.equal(mux.isComplete(), true);
  });

  it("onComplete callback fires when all sources close", () => {
    const mux = new StreamMuxer<string>();
    mux.addSource("x");
    let fired = false;
    mux.onComplete(() => { fired = true; });
    mux.closeSource("x");
    assert.equal(fired, true);
  });

  it("push on closed source throws", () => {
    const mux = new StreamMuxer<string>();
    mux.addSource("s");
    mux.closeSource("s");
    assert.throws(() => mux.push("s", "late"), /closed/i);
  });

  it("push on unknown source throws", () => {
    const mux = new StreamMuxer<string>();
    assert.throws(() => mux.push("ghost", "x"), /unknown source/i);
  });

  it("eventCount tracks total events pushed", () => {
    const mux = new StreamMuxer<number>();
    mux.addSource("s");
    mux.push("s", 1);
    mux.push("s", 2);
    assert.equal(mux.eventCount, 2);
  });

  it("drain returns all buffered events in order", () => {
    const mux = new StreamMuxer<string>();
    mux.addSource("a");
    mux.addSource("b");
    mux.push("a", "x");
    mux.push("b", "y");
    const events = mux.drain();
    assert.equal(events.length, 2);
    assert.equal(events[0].source, "a");
    assert.equal(events[1].source, "b");
  });
});
