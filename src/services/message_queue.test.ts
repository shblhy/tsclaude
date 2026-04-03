import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MessageQueue } from "./message_queue.ts";

describe("MessageQueue", () => {
  it("delivers message to subscriber immediately", () => {
    const mq = new MessageQueue<number>();
    const received: number[] = [];
    mq.subscribe("nums", (n) => received.push(n));
    mq.publish("nums", 1);
    mq.publish("nums", 2);
    assert.deepEqual(received, [1, 2]);
  });

  it("queues messages when no subscriber", () => {
    const mq = new MessageQueue<string>();
    mq.publish("t", "a");
    mq.publish("t", "b");
    assert.equal(mq.getStats("t").pending, 2);
  });

  it("delivers backlog when subscriber joins", () => {
    const mq = new MessageQueue<string>();
    mq.publish("t", "x");
    mq.publish("t", "y");
    const received: string[] = [];
    mq.subscribe("t", (m) => received.push(m));
    assert.deepEqual(received, ["x", "y"]);
    assert.equal(mq.getStats("t").pending, 0);
  });

  it("tracks processed count", () => {
    const mq = new MessageQueue<number>();
    mq.subscribe("n", () => {});
    mq.publish("n", 1);
    mq.publish("n", 2);
    assert.equal(mq.getStats("n").processed, 2);
  });

  it("supports unsubscribe", () => {
    const mq = new MessageQueue<number>();
    const received: number[] = [];
    const handler = (n: number) => received.push(n);
    mq.subscribe("t", handler);
    mq.publish("t", 1);
    mq.unsubscribe("t", handler);
    mq.publish("t", 2);
    assert.deepEqual(received, [1]);
    assert.equal(mq.getStats("t").pending, 1);
  });

  it("polls messages manually", () => {
    const mq = new MessageQueue<number>();
    mq.publish("t", 10);
    mq.publish("t", 20);
    assert.equal(mq.poll("t"), 10);
    assert.equal(mq.poll("t"), 20);
    assert.equal(mq.poll("t"), undefined);
  });

  it("clears a topic", () => {
    const mq = new MessageQueue<number>();
    mq.publish("t", 1);
    mq.publish("t", 2);
    mq.clear("t");
    assert.equal(mq.getStats("t").pending, 0);
    assert.equal(mq.poll("t"), undefined);
  });

  it("supports multiple topics independently", () => {
    const mq = new MessageQueue<string>();
    const a: string[] = [];
    const b: string[] = [];
    mq.subscribe("A", m => a.push(m));
    mq.subscribe("B", m => b.push(m));
    mq.publish("A", "hello");
    mq.publish("B", "world");
    assert.deepEqual(a, ["hello"]);
    assert.deepEqual(b, ["world"]);
  });
});
