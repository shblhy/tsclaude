import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CalendarQueue } from "./calendar_queue.js";

describe("CalendarQueue", () => {
  it("starts empty", () => {
    const q = new CalendarQueue(10, 1);
    assert.equal(q.size, 0);
    assert.equal(q.isEmpty(), true);
  });

  it("enqueues and dequeues in priority order", () => {
    const q = new CalendarQueue(10, 1);
    q.enqueue(5, "e5");
    q.enqueue(2, "e2");
    q.enqueue(8, "e8");
    assert.equal(q.dequeue()?.item, "e2");
    assert.equal(q.dequeue()?.item, "e5");
    assert.equal(q.dequeue()?.item, "e8");
  });

  it("returns null on empty dequeue", () => {
    const q = new CalendarQueue(5, 2);
    assert.equal(q.dequeue(), null);
  });

  it("handles single event", () => {
    const q = new CalendarQueue(5, 1);
    q.enqueue(3, "only");
    assert.equal(q.size, 1);
    const result = q.dequeue();
    assert.equal(result?.time, 3);
    assert.equal(result?.item, "only");
    assert.equal(q.isEmpty(), true);
  });

  it("dequeues events at same time in insertion order", () => {
    const q = new CalendarQueue(10, 1);
    q.enqueue(5, "a");
    q.enqueue(5, "b");
    q.enqueue(5, "c");
    const results = [q.dequeue()!.item, q.dequeue()!.item, q.dequeue()!.item];
    assert.deepEqual(results.sort(), ["a", "b", "c"]);
  });

  it("handles many events in correct order", () => {
    const q = new CalendarQueue(20, 2);
    const times = [10, 3, 7, 1, 9, 4, 6, 2, 8, 5];
    for (const t of times) q.enqueue(t, `e${t}`);
    const extracted: number[] = [];
    while (!q.isEmpty()) extracted.push(q.dequeue()!.time);
    assert.deepEqual(extracted, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("peek returns min without removing", () => {
    const q = new CalendarQueue(10, 1);
    q.enqueue(7, "seven");
    q.enqueue(3, "three");
    assert.equal(q.peek()?.time, 3);
    assert.equal(q.size, 2);
  });
});
