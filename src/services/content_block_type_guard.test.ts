import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ContentBlockTypeGuard,
  isTextBlock,
  isToolUseBlock,
  isToolResultBlock,
  isImageBlock,
  isThinkingBlock,
} from "./content_block_type_guard.ts";

describe("ContentBlockTypeGuard", () => {
  it("identifies text blocks", () => {
    assert.equal(isTextBlock({ type: "text", text: "hello" }), true);
    assert.equal(isTextBlock({ type: "tool_use", id: "x", name: "y", input: {} }), false);
  });

  it("identifies tool_use blocks", () => {
    assert.equal(isToolUseBlock({ type: "tool_use", id: "id1", name: "bash", input: {} }), true);
    assert.equal(isToolUseBlock({ type: "text", text: "x" }), false);
  });

  it("identifies tool_result blocks", () => {
    assert.equal(isToolResultBlock({ type: "tool_result", tool_use_id: "id1", content: "ok" }), true);
    assert.equal(isToolResultBlock({ type: "text", text: "x" }), false);
  });

  it("identifies image blocks", () => {
    assert.equal(isImageBlock({ type: "image", source: { type: "base64", media_type: "image/png", data: "abc" } }), true);
    assert.equal(isImageBlock({ type: "text", text: "x" }), false);
  });

  it("identifies thinking blocks", () => {
    assert.equal(isThinkingBlock({ type: "thinking", thinking: "let me think" }), true);
    assert.equal(isThinkingBlock({ type: "text", text: "x" }), false);
  });

  it("guard class methods match standalone functions", () => {
    const g = new ContentBlockTypeGuard();
    const block = { type: "text", text: "hello" };
    assert.equal(g.isText(block), isTextBlock(block));
    assert.equal(g.isToolUse(block), isToolUseBlock(block));
  });

  it("classifyBlock returns type string", () => {
    const g = new ContentBlockTypeGuard();
    assert.equal(g.classifyBlock({ type: "text", text: "x" }), "text");
    assert.equal(g.classifyBlock({ type: "tool_use", id: "i", name: "n", input: {} }), "tool_use");
    assert.equal(g.classifyBlock({ type: "thinking", thinking: "t" }), "thinking");
    assert.equal(g.classifyBlock({ type: "unknown_xyz" }), "unknown");
  });

  it("filterByType extracts matching blocks", () => {
    const g = new ContentBlockTypeGuard();
    const blocks = [
      { type: "text", text: "a" },
      { type: "tool_use", id: "1", name: "bash", input: {} },
      { type: "text", text: "b" },
    ];
    const texts = g.filterByType(blocks, "text");
    assert.equal(texts.length, 2);
    assert.equal(texts[0].text, "a");
  });

  it("hasType checks if any block matches", () => {
    const g = new ContentBlockTypeGuard();
    const blocks = [{ type: "text", text: "x" }, { type: "tool_use", id: "1", name: "n", input: {} }];
    assert.equal(g.hasType(blocks, "tool_use"), true);
    assert.equal(g.hasType(blocks, "image"), false);
  });
});
