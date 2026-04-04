import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Rope } from "./rope_data_structure.js";

describe("Rope", () => {
  it("creates rope from string", () => {
    const r = new Rope("hello");
    assert.equal(r.toString(), "hello");
  });

  it("concatenates two ropes", () => {
    const r1 = new Rope("hello");
    const r2 = new Rope(" world");
    const r3 = r1.concat(r2);
    assert.equal(r3.toString(), "hello world");
  });

  it("returns length", () => {
    const r = new Rope("hello world");
    assert.equal(r.length, 11);
  });

  it("index returns character at position", () => {
    const r = new Rope("hello");
    assert.equal(r.charAt(1), "e");
    assert.equal(r.charAt(4), "o");
  });

  it("split divides rope at index", () => {
    const r = new Rope("hello world");
    const [left, right] = r.split(5);
    assert.equal(left.toString(), "hello");
    assert.equal(right.toString(), " world");
  });

  it("handles empty rope", () => {
    const r = new Rope("");
    assert.equal(r.length, 0);
    assert.equal(r.toString(), "");
  });
});
