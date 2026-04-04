import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GapBuffer } from "./gap_buffer.js";

describe("GapBuffer", () => {
  it("inserts text at cursor", () => {
    const buf = new GapBuffer();
    buf.insert("Hello");
    assert.equal(buf.getText(), "Hello");
  });

  it("moves cursor and inserts", () => {
    const buf = new GapBuffer();
    buf.insert("Hello");
    buf.moveCursor(0);
    buf.insert("Say ");
    assert.equal(buf.getText(), "Say Hello");
  });

  it("deletes characters before cursor", () => {
    const buf = new GapBuffer();
    buf.insert("Hello World");
    buf.delete(6);
    assert.equal(buf.getText(), "Hello");
  });

  it("deletes characters after cursor", () => {
    const buf = new GapBuffer();
    buf.insert("Hello World");
    buf.moveCursor(5);
    buf.deleteForward(6);
    assert.equal(buf.getText(), "Hello");
  });

  it("returns cursor position", () => {
    const buf = new GapBuffer();
    buf.insert("Hello");
    assert.equal(buf.getCursor(), 5);
    buf.moveCursor(2);
    assert.equal(buf.getCursor(), 2);
  });

  it("returns text length", () => {
    const buf = new GapBuffer();
    buf.insert("Hello World");
    assert.equal(buf.length(), 11);
  });

  it("gets character at position", () => {
    const buf = new GapBuffer();
    buf.insert("Hello");
    assert.equal(buf.charAt(0), "H");
    assert.equal(buf.charAt(4), "o");
  });

  it("handles multiple operations efficiently", () => {
    const buf = new GapBuffer();
    buf.insert("the quick brown fox");
    buf.moveCursor(4);
    buf.insert("very ");
    assert.equal(buf.getText(), "the very quick brown fox");
  });
});
