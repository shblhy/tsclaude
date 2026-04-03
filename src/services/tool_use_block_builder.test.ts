import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolUseBlockBuilder } from "./tool_use_block_builder.ts";

describe("ToolUseBlockBuilder", () => {
  it("builds a basic tool_use block", () => {
    const b = new ToolUseBlockBuilder();
    const block = b.build("bash", "toolu_01", { command: "ls -la" });
    assert.equal(block.type, "tool_use");
    assert.equal(block.name, "bash");
    assert.equal(block.id, "toolu_01");
    assert.deepEqual(block.input, { command: "ls -la" });
  });

  it("auto-generates id when not provided", () => {
    const b = new ToolUseBlockBuilder();
    const block = b.build("read", undefined, { file_path: "/tmp/x" });
    assert.ok(block.id.startsWith("toolu_"));
    assert.ok(block.id.length > 6);
  });

  it("builds tool_result block", () => {
    const b = new ToolUseBlockBuilder();
    const result = b.buildResult("toolu_01", "file contents here");
    assert.equal(result.type, "tool_result");
    assert.equal(result.tool_use_id, "toolu_01");
    assert.equal(result.content, "file contents here");
  });

  it("builds error tool_result block", () => {
    const b = new ToolUseBlockBuilder();
    const result = b.buildErrorResult("toolu_01", "Permission denied");
    assert.equal(result.type, "tool_result");
    assert.equal(result.is_error, true);
    assert.ok(result.content.includes("Permission denied"));
  });

  it("builds tool_result with content array", () => {
    const b = new ToolUseBlockBuilder();
    const content = [{ type: "text", text: "hello" }];
    const result = b.buildResultWithContent("toolu_02", content);
    assert.equal(result.type, "tool_result");
    assert.deepEqual(result.content, content);
  });

  it("fromPair creates matched use+result pair", () => {
    const b = new ToolUseBlockBuilder();
    const pair = b.fromPair("bash", { command: "echo hi" }, "hi");
    assert.equal(pair.use.type, "tool_use");
    assert.equal(pair.result.type, "tool_result");
    assert.equal(pair.use.id, pair.result.tool_use_id);
  });

  it("validates tool_use block has required fields", () => {
    const b = new ToolUseBlockBuilder();
    const valid = b.isValidToolUse({ type: "tool_use", id: "x", name: "bash", input: {} });
    assert.equal(valid, true);
    const invalid = b.isValidToolUse({ type: "tool_use", name: "bash", input: {} });
    assert.equal(invalid, false);
  });
});
