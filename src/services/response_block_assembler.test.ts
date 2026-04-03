import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ResponseBlockAssembler } from "./response_block_assembler.js";

describe("ResponseBlockAssembler", () => {
  it("assembles single text block into response", () => {
    const asm = new ResponseBlockAssembler();
    asm.addTextBlock("Hello, world!");
    const response = asm.assemble();
    assert.equal(response.content.length, 1);
    assert.equal(response.content[0].type, "text");
    assert.equal((response.content[0] as any).text, "Hello, world!");
  });

  it("assembles tool_use block with id and name", () => {
    const asm = new ResponseBlockAssembler();
    asm.addToolUseBlock("t1", "read_file", { path: "foo.ts" });
    const response = asm.assemble();
    assert.equal(response.content.length, 1);
    const block = response.content[0] as any;
    assert.equal(block.type, "tool_use");
    assert.equal(block.id, "t1");
    assert.equal(block.name, "read_file");
    assert.deepEqual(block.input, { path: "foo.ts" });
  });

  it("assembles thinking block", () => {
    const asm = new ResponseBlockAssembler();
    asm.addThinkingBlock("I should read the file first.");
    const response = asm.assemble();
    assert.equal(response.content[0].type, "thinking");
    assert.equal((response.content[0] as any).thinking, "I should read the file first.");
  });

  it("preserves insertion order across block types", () => {
    const asm = new ResponseBlockAssembler();
    asm.addThinkingBlock("think");
    asm.addTextBlock("explain");
    asm.addToolUseBlock("t1", "bash", { cmd: "ls" });
    const response = asm.assemble();
    assert.equal(response.content[0].type, "thinking");
    assert.equal(response.content[1].type, "text");
    assert.equal(response.content[2].type, "tool_use");
  });

  it("stopReason is set", () => {
    const asm = new ResponseBlockAssembler();
    asm.addTextBlock("done");
    asm.setStopReason("end_turn");
    const response = asm.assemble();
    assert.equal(response.stopReason, "end_turn");
  });

  it("setUsage records token usage", () => {
    const asm = new ResponseBlockAssembler();
    asm.setUsage({ inputTokens: 100, outputTokens: 50 });
    const response = asm.assemble();
    assert.equal(response.usage.inputTokens, 100);
    assert.equal(response.usage.outputTokens, 50);
  });

  it("blockCount reflects added blocks", () => {
    const asm = new ResponseBlockAssembler();
    asm.addTextBlock("a");
    asm.addTextBlock("b");
    assert.equal(asm.blockCount, 2);
  });

  it("hasToolUse returns true when tool_use block present", () => {
    const asm = new ResponseBlockAssembler();
    asm.addToolUseBlock("t1", "bash", {});
    assert.equal(asm.hasToolUse, true);
  });

  it("hasToolUse returns false with only text blocks", () => {
    const asm = new ResponseBlockAssembler();
    asm.addTextBlock("just text");
    assert.equal(asm.hasToolUse, false);
  });

  it("reset clears all blocks and metadata", () => {
    const asm = new ResponseBlockAssembler();
    asm.addTextBlock("x");
    asm.setStopReason("end_turn");
    asm.reset();
    assert.equal(asm.blockCount, 0);
    const response = asm.assemble();
    assert.equal(response.stopReason, undefined);
  });
});
