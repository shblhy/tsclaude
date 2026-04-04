import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PersistentStack } from "./persistent_stack.js";

describe("PersistentStack", () => {
  it("should push and create new version", () => {
    const s0 = new PersistentStack<number>();
    const s1 = s0.push(1);
    const s2 = s1.push(2);
    assert.equal(s2.peek(), 2);
    assert.equal(s1.peek(), 1);
    assert.equal(s0.isEmpty(), true);
  });

  it("should pop without modifying original", () => {
    const s0 = new PersistentStack<number>();
    const s1 = s0.push(10).push(20);
    const s2 = s1.pop();
    assert.equal(s1.peek(), 20);
    assert.equal(s2.peek(), 10);
  });

  it("should report size correctly", () => {
    let s = new PersistentStack<number>();
    s = s.push(1).push(2).push(3);
    assert.equal(s.size(), 3);
    assert.equal(s.pop().size(), 2);
  });

  it("should handle empty stack", () => {
    const s = new PersistentStack<string>();
    assert.equal(s.isEmpty(), true);
    assert.equal(s.peek(), undefined);
  });
});
