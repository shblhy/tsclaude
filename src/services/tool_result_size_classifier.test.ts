import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolResultSizeClassifier, SizeClass } from "./tool_result_size_classifier.js";

describe("ToolResultSizeClassifier", () => {
  it("classifies empty result as TINY", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.classify(""), SizeClass.TINY);
  });

  it("classifies small result as TINY", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.classify("ok"), SizeClass.TINY);
  });

  it("classifies medium result as SMALL", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.classify("a".repeat(500)), SizeClass.SMALL);
  });

  it("classifies large result as MEDIUM", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.classify("a".repeat(5_000)), SizeClass.MEDIUM);
  });

  it("classifies very large result as LARGE", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.classify("a".repeat(50_000)), SizeClass.LARGE);
  });

  it("classifies huge result as HUGE", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.classify("a".repeat(200_000)), SizeClass.HUGE);
  });

  it("needsTruncation returns false for TINY", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.needsTruncation("small text"), false);
  });

  it("needsTruncation returns true for HUGE", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.needsTruncation("a".repeat(200_000)), true);
  });

  it("needsTruncation returns true for LARGE", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.needsTruncation("a".repeat(50_000)), true);
  });

  it("suggestedMaxChars for TINY is undefined (no truncation)", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.suggestedMaxChars(SizeClass.TINY), undefined);
  });

  it("suggestedMaxChars for LARGE returns a number", () => {
    const c = new ToolResultSizeClassifier();
    const max = c.suggestedMaxChars(SizeClass.LARGE);
    assert.ok(typeof max === "number" && max > 0);
  });

  it("charCount returns byte count of content", () => {
    const c = new ToolResultSizeClassifier();
    assert.equal(c.charCount("hello"), 5);
  });

  it("custom thresholds override defaults", () => {
    const c = new ToolResultSizeClassifier({ tiny: 10, small: 100, medium: 1000, large: 10_000 });
    assert.equal(c.classify("a".repeat(50)), SizeClass.SMALL);
    assert.equal(c.classify("a".repeat(500)), SizeClass.MEDIUM);
  });
});
