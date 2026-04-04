import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CircularBuffer } from "./circular_buffer.ts";

describe("CircularBuffer", () => {
  it("should enqueue and dequeue", () => {
    const buf = new CircularBuffer<number>(3);
    buf.enqueue(1); buf.enqueue(2); buf.enqueue(3);
    assert.strictEqual(buf.dequeue(), 1);
    assert.strictEqual(buf.dequeue(), 2);
  });

  it("should overwrite old items when full", () => {
    const buf = new CircularBuffer<number>(2);
    buf.enqueue(1); buf.enqueue(2); buf.enqueue(3);
    assert.strictEqual(buf.dequeue(), 2);
  });

  it("should report size and capacity", () => {
    const buf = new CircularBuffer<number>(5);
    buf.enqueue(1); buf.enqueue(2);
    assert.strictEqual(buf.size, 2);
    assert.strictEqual(buf.capacity, 5);
  });
});
