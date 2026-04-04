import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PieceTable } from "./piece_table.js";

describe("PieceTable", () => {
  it("initializes with original text", () => {
    const pt = new PieceTable("Hello World");
    assert.equal(pt.getText(), "Hello World");
  });

  it("inserts text at position", () => {
    const pt = new PieceTable("Hello World");
    pt.insert(5, " Beautiful");
    assert.equal(pt.getText(), "Hello Beautiful World");
  });

  it("inserts at beginning", () => {
    const pt = new PieceTable("World");
    pt.insert(0, "Hello ");
    assert.equal(pt.getText(), "Hello World");
  });

  it("inserts at end", () => {
    const pt = new PieceTable("Hello");
    pt.insert(5, " World");
    assert.equal(pt.getText(), "Hello World");
  });

  it("deletes text", () => {
    const pt = new PieceTable("Hello Beautiful World");
    pt.delete(5, 10);
    assert.equal(pt.getText(), "Hello World");
  });

  it("deletes from beginning", () => {
    const pt = new PieceTable("Hello World");
    pt.delete(0, 6);
    assert.equal(pt.getText(), "World");
  });

  it("returns text length", () => {
    const pt = new PieceTable("Hello");
    assert.equal(pt.length(), 5);
    pt.insert(5, " World");
    assert.equal(pt.length(), 11);
  });

  it("gets character at position", () => {
    const pt = new PieceTable("Hello");
    assert.equal(pt.charAt(0), "H");
    assert.equal(pt.charAt(4), "o");
  });

  it("handles multiple edits", () => {
    const pt = new PieceTable("the fox");
    pt.insert(4, "quick ");
    pt.insert(0, "the ");
    pt.delete(0, 4);
    assert.equal(pt.getText(), "the quick fox");
  });
});
