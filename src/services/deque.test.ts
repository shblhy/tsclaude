import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Deque } from "./deque.ts";

describe("Deque", () => {
  it("should push and pop from front and back", () => {
    const dq = new Deque<number>();
    dq.pushBack(1); dq.pushBack(2); dq.pushFront(0);
    assert.strictEqual(dq.front(), 0);
    assert.strictEqual(dq.back(), 2);
    assert.strictEqual(dq.popFront(), 0);
    assert.strictEqual(dq.popBack(), 2);
  });

  it("should report size and emptiness", () => {
    const dq = new Deque<string>();
    assert.strictEqual(dq.isEmpty(), true);
    dq.pushBack("a");
    assert.strictEqual(dq.size, 1);
  });
});
