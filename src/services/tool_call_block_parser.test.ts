import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolCallBlockParser } from "./tool_call_block_parser.js";

describe("ToolCallBlockParser", () => {
  it("parses Anthropic tool_use block format", () => {
    const parser = new ToolCallBlockParser();
    const block = {
      type: "tool_use",
      id: "toolu_01",
      name: "read_file",
      input: { path: "foo.ts" },
    };
    const result = parser.parseAnthropicBlock(block);
    assert.equal(result.id, "toolu_01");
    assert.equal(result.name, "read_file");
    assert.deepEqual(result.input, { path: "foo.ts" });
  });

  it("parses OpenAI function_call format", () => {
    const parser = new ToolCallBlockParser();
    const call = {
      id: "call_abc",
      type: "function",
      function: { name: "bash", arguments: '{"cmd":"ls"}' },
    };
    const result = parser.parseOpenAICall(call);
    assert.equal(result.id, "call_abc");
    assert.equal(result.name, "bash");
    assert.deepEqual(result.input, { cmd: "ls" });
  });

  it("parseOpenAICall handles invalid JSON arguments with parseError", () => {
    const parser = new ToolCallBlockParser();
    const call = {
      id: "call_bad",
      type: "function",
      function: { name: "bash", arguments: "{invalid}" },
    };
    const result = parser.parseOpenAICall(call);
    assert.ok(result.parseError);
    assert.equal(result.input, null);
  });

  it("parseAnthropicBlock sets parseError when input is missing", () => {
    const parser = new ToolCallBlockParser();
    const block = { type: "tool_use", id: "t1", name: "foo" };
    const result = parser.parseAnthropicBlock(block as any);
    assert.equal(result.parseError, undefined);
    assert.deepEqual(result.input, {});
  });

  it("auto-detects anthropic format from content array", () => {
    const parser = new ToolCallBlockParser();
    const content = [
      { type: "text", text: "Sure" },
      { type: "tool_use", id: "t2", name: "grep", input: { pattern: "foo" } },
    ];
    const calls = parser.extractFromContent(content);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].name, "grep");
  });

  it("extractFromOpenAICalls processes array of tool calls", () => {
    const parser = new ToolCallBlockParser();
    const calls = [
      { id: "c1", type: "function", function: { name: "a", arguments: '{"x":1}' } },
      { id: "c2", type: "function", function: { name: "b", arguments: '{"y":2}' } },
    ];
    const results = parser.extractFromOpenAICalls(calls);
    assert.equal(results.length, 2);
    assert.equal(results[0].name, "a");
    assert.equal(results[1].name, "b");
  });

  it("normalizeInput converts JSON string to object", () => {
    const parser = new ToolCallBlockParser();
    const result = parser.normalizeInput('{"k":"v"}');
    assert.deepEqual(result, { k: "v" });
  });

  it("normalizeInput returns object as-is", () => {
    const parser = new ToolCallBlockParser();
    const obj = { a: 1 };
    assert.deepEqual(parser.normalizeInput(obj), obj);
  });

  it("parseCount tracks total successful parses", () => {
    const parser = new ToolCallBlockParser();
    parser.parseAnthropicBlock({ type: "tool_use", id: "x", name: "y", input: {} });
    parser.parseAnthropicBlock({ type: "tool_use", id: "z", name: "w", input: {} });
    assert.equal(parser.parseCount, 2);
  });

  it("errorCount tracks parse failures", () => {
    const parser = new ToolCallBlockParser();
    parser.parseOpenAICall({ id: "e1", type: "function", function: { name: "f", arguments: "BROKEN" } });
    assert.equal(parser.errorCount, 1);
  });
});
