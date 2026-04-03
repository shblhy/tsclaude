import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { McpToolCallFormatter } from "./mcp_tool_call_formatter.ts";

describe("McpToolCallFormatter", () => {
  it("formats tool name with server prefix", () => {
    const f = new McpToolCallFormatter();
    const formatted = f.formatToolName("filesystem", "read_file");
    assert.equal(formatted, "mcp__filesystem__read_file");
  });

  it("parses tool name back to server and tool", () => {
    const f = new McpToolCallFormatter();
    const parsed = f.parseToolName("mcp__filesystem__read_file");
    assert.equal(parsed.server, "filesystem");
    assert.equal(parsed.tool, "read_file");
  });

  it("returns null for non-mcp tool names", () => {
    const f = new McpToolCallFormatter();
    assert.equal(f.parseToolName("bash"), null);
    assert.equal(f.parseToolName("read"), null);
  });

  it("isMcpTool returns true for mcp__ prefixed names", () => {
    const f = new McpToolCallFormatter();
    assert.equal(f.isMcpTool("mcp__server__tool"), true);
    assert.equal(f.isMcpTool("bash"), false);
  });

  it("formats tool call input as JSON string", () => {
    const f = new McpToolCallFormatter();
    const input = { path: "/tmp/file.txt", content: "hello" };
    const result = f.formatInput(input);
    assert.equal(typeof result, "string");
    assert.deepEqual(JSON.parse(result), input);
  });

  it("parses tool call result from string", () => {
    const f = new McpToolCallFormatter();
    const result = f.parseResult('{"success":true,"data":"hello"}');
    assert.deepEqual(result, { success: true, data: "hello" });
  });

  it("wraps error in tool result format", () => {
    const f = new McpToolCallFormatter();
    const errResult = f.formatError("Connection refused");
    assert.equal(errResult.isError, true);
    assert.ok(errResult.content.some((c: { type: string; text: string }) => c.text.includes("Connection refused")));
  });

  it("builds tool description from mcp schema", () => {
    const f = new McpToolCallFormatter();
    const schema = {
      name: "read_file",
      description: "Read a file from the filesystem",
      inputSchema: { type: "object", properties: { path: { type: "string" } } },
    };
    const desc = f.buildToolDescription("filesystem", schema);
    assert.ok(desc.name.startsWith("mcp__"));
    assert.equal(desc.description, schema.description);
    assert.deepEqual(desc.inputSchema, schema.inputSchema);
  });

  it("extractServerName returns server part", () => {
    const f = new McpToolCallFormatter();
    assert.equal(f.extractServerName("mcp__myserver__mytool"), "myserver");
    assert.equal(f.extractServerName("bash"), null);
  });
});
