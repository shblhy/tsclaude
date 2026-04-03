import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ContextWindowFragmentMerger } from "./context_window_fragment_merger.js";

describe("ContextWindowFragmentMerger", () => {
  it("starts with empty fragments", () => {
    const merger = new ContextWindowFragmentMerger();
    assert.equal(merger.fragmentCount, 0);
  });

  it("adds a fragment", () => {
    const merger = new ContextWindowFragmentMerger();
    merger.addFragment({ id: "f1", content: "hello", priority: 1 });
    assert.equal(merger.fragmentCount, 1);
  });

  it("merge returns content of all fragments in priority order", () => {
    const merger = new ContextWindowFragmentMerger();
    merger.addFragment({ id: "low", content: "low-priority", priority: 1 });
    merger.addFragment({ id: "high", content: "high-priority", priority: 10 });
    const merged = merger.merge();
    assert.equal(merged.indexOf("high-priority") < merged.indexOf("low-priority"), true);
  });

  it("merge joins fragments with separator", () => {
    const merger = new ContextWindowFragmentMerger({ separator: "\n---\n" });
    merger.addFragment({ id: "a", content: "part-a", priority: 1 });
    merger.addFragment({ id: "b", content: "part-b", priority: 2 });
    const merged = merger.merge();
    assert.ok(merged.includes("\n---\n"));
  });

  it("totalChars returns sum of all fragment lengths", () => {
    const merger = new ContextWindowFragmentMerger();
    merger.addFragment({ id: "x", content: "abc", priority: 1 });
    merger.addFragment({ id: "y", content: "de", priority: 2 });
    assert.equal(merger.totalChars, 5);
  });

  it("removeFragment removes by id", () => {
    const merger = new ContextWindowFragmentMerger();
    merger.addFragment({ id: "to-remove", content: "x", priority: 1 });
    merger.removeFragment("to-remove");
    assert.equal(merger.fragmentCount, 0);
  });

  it("hasFragment returns true for existing id", () => {
    const merger = new ContextWindowFragmentMerger();
    merger.addFragment({ id: "exist", content: "data", priority: 5 });
    assert.equal(merger.hasFragment("exist"), true);
    assert.equal(merger.hasFragment("missing"), false);
  });

  it("replacing fragment with same id updates content", () => {
    const merger = new ContextWindowFragmentMerger();
    merger.addFragment({ id: "f1", content: "old", priority: 1 });
    merger.addFragment({ id: "f1", content: "new", priority: 1 });
    assert.equal(merger.fragmentCount, 1);
    assert.ok(merger.merge().includes("new"));
  });

  it("clear removes all fragments", () => {
    const merger = new ContextWindowFragmentMerger();
    merger.addFragment({ id: "a", content: "x", priority: 1 });
    merger.addFragment({ id: "b", content: "y", priority: 2 });
    merger.clear();
    assert.equal(merger.fragmentCount, 0);
    assert.equal(merger.totalChars, 0);
  });

  it("fitsInBudget returns true when totalChars <= budget", () => {
    const merger = new ContextWindowFragmentMerger();
    merger.addFragment({ id: "a", content: "hello", priority: 1 });
    assert.equal(merger.fitsInBudget(10), true);
    assert.equal(merger.fitsInBudget(4), false);
  });
});
