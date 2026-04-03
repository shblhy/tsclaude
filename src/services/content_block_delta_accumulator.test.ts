import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ContentBlockDeltaAccumulator } from "./content_block_delta_accumulator.js";

describe("ContentBlockDeltaAccumulator", () => {
  it("accumulates text_delta events into a single text block", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(0, "text");
    acc.applyDelta(0, { type: "text_delta", text: "Hello" });
    acc.applyDelta(0, { type: "text_delta", text: ", " });
    acc.applyDelta(0, { type: "text_delta", text: "world!" });
    const block = acc.getBlock(0);
    assert.equal(block?.type, "text");
    assert.equal(block?.text, "Hello, world!");
  });

  it("accumulates thinking_delta into thinking block", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(0, "thinking");
    acc.applyDelta(0, { type: "thinking_delta", thinking: "step 1" });
    acc.applyDelta(0, { type: "thinking_delta", thinking: " step 2" });
    const block = acc.getBlock(0);
    assert.equal(block?.type, "thinking");
    assert.equal(block?.thinking, "step 1 step 2");
  });

  it("accumulates input_json_delta into tool_use block", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(1, "tool_use", { name: "read", id: "t1" });
    acc.applyDelta(1, { type: "input_json_delta", partial_json: '{"path":' });
    acc.applyDelta(1, { type: "input_json_delta", partial_json: '"foo.ts"}' });
    const block = acc.getBlock(1);
    assert.equal(block?.type, "tool_use");
    assert.equal(block?.id, "t1");
    assert.equal(block?.name, "read");
    assert.equal(block?.inputJson, '{"path":"foo.ts"}');
  });

  it("handles multiple parallel blocks", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(0, "text");
    acc.startBlock(1, "tool_use", { name: "bash", id: "t2" });
    acc.applyDelta(0, { type: "text_delta", text: "running" });
    acc.applyDelta(1, { type: "input_json_delta", partial_json: '{}' });
    assert.equal(acc.getBlock(0)?.text, "running");
    assert.equal(acc.getBlock(1)?.inputJson, "{}");
  });

  it("stopBlock marks block as complete", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(0, "text");
    acc.applyDelta(0, { type: "text_delta", text: "hi" });
    acc.stopBlock(0);
    assert.equal(acc.isComplete(0), true);
  });

  it("returns all complete blocks", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(0, "text");
    acc.applyDelta(0, { type: "text_delta", text: "A" });
    acc.stopBlock(0);
    acc.startBlock(1, "text");
    acc.applyDelta(1, { type: "text_delta", text: "B" });
    // block 1 not stopped yet
    const complete = acc.getCompleteBlocks();
    assert.equal(complete.length, 1);
    assert.equal(complete[0].text, "A");
  });

  it("getAllBlocks returns all blocks regardless of completion", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(0, "text");
    acc.startBlock(1, "thinking");
    assert.equal(acc.getAllBlocks().length, 2);
  });

  it("reset clears all state", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(0, "text");
    acc.applyDelta(0, { type: "text_delta", text: "x" });
    acc.reset();
    assert.equal(acc.getAllBlocks().length, 0);
    assert.equal(acc.getBlock(0), undefined);
  });

  it("throws on unknown block index", () => {
    const acc = new ContentBlockDeltaAccumulator();
    assert.throws(() => acc.applyDelta(99, { type: "text_delta", text: "x" }), /unknown block/i);
  });

  it("deltaCount tracks total deltas applied", () => {
    const acc = new ContentBlockDeltaAccumulator();
    acc.startBlock(0, "text");
    acc.applyDelta(0, { type: "text_delta", text: "a" });
    acc.applyDelta(0, { type: "text_delta", text: "b" });
    assert.equal(acc.deltaCount, 2);
  });
});
