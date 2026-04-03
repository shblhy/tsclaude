import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RopeString } from "./rope_string.js";

describe("RopeString", () => {
  it("should create from string", () => {
    const rope = new RopeString("hello");
    assert.equal(rope.toString(), "hello");
    assert.equal(rope.length(), 5);
  });

  it("should concatenate two ropes", () => {
    const r1 = new RopeString("hello ");
    const r2 = new RopeString("world");
    const result = r1.concat(r2);
    assert.equal(result.toString(), "hello world");
    assert.equal(result.length(), 11);
  });

  it("should index into rope", () => {
    const rope = new RopeString("hello");
    assert.equal(rope.charAt(0), "h");
    assert.equal(rope.charAt(4), "o");
  });

  it("should split rope at index", () => {
    const rope = new RopeString("hello world");
    const [left, right] = rope.split(5);
    assert.equal(left.toString(), "hello");
    assert.equal(right.toString(), " world");
  });

  it("should insert at position", () => {
    const rope = new RopeString("helo");
    const result = rope.insert(3, "l");
    assert.equal(result.toString(), "hello");
  });

  it("should delete range", () => {
    const rope = new RopeString("hello world");
    const result = rope.delete(5, 6);
    assert.equal(result.toString(), "helloworld");
  });

  it("should handle empty string", () => {
    const rope = new RopeString("");
    assert.equal(rope.length(), 0);
    assert.equal(rope.toString(), "");
  });
});
