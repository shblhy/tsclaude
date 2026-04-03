import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolExecutionTimeline } from "./tool_execution_timeline.ts";

describe("ToolExecutionTimeline", () => {
  it("starts empty", () => {
    const t = new ToolExecutionTimeline();
    assert.equal(t.entryCount(), 0);
  });

  it("records tool start event", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("tool-1", "Bash", { command: "ls" });
    assert.equal(t.entryCount(), 1);
  });

  it("records tool end event and stores duration", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("tool-1", "Bash", { command: "ls" });
    t.recordEnd("tool-1", "success");
    const entry = t.getEntry("tool-1");
    assert.ok(entry);
    assert.equal(entry.status, "success");
    assert.ok(entry.durationMs >= 0);
  });

  it("records error status on failure", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("tool-2", "Read", { path: "/foo" });
    t.recordEnd("tool-2", "error", "File not found");
    const entry = t.getEntry("tool-2");
    assert.equal(entry?.status, "error");
    assert.equal(entry?.errorMessage, "File not found");
  });

  it("tracks pending entries (started but not ended)", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("tool-3", "Bash", {});
    t.recordStart("tool-4", "Read", {});
    t.recordEnd("tool-3", "success");
    assert.deepEqual(t.pendingIds(), ["tool-4"]);
  });

  it("getAll returns entries in insertion order", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("a", "Bash", {});
    t.recordStart("b", "Read", {});
    t.recordEnd("b", "success");
    t.recordEnd("a", "success");
    const all = t.getAll();
    assert.equal(all[0].id, "a");
    assert.equal(all[1].id, "b");
  });

  it("totalDuration sums completed entry durations", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("x", "Bash", {});
    t.recordEnd("x", "success");
    t.recordStart("y", "Read", {});
    t.recordEnd("y", "success");
    assert.ok(t.totalDuration() >= 0);
  });

  it("successCount and errorCount are accurate", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("s1", "Bash", {});
    t.recordEnd("s1", "success");
    t.recordStart("s2", "Glob", {});
    t.recordEnd("s2", "success");
    t.recordStart("e1", "Write", {});
    t.recordEnd("e1", "error", "Permission denied");
    assert.equal(t.successCount(), 2);
    assert.equal(t.errorCount(), 1);
  });

  it("byTool returns entries filtered by tool name", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("1", "Bash", {});
    t.recordEnd("1", "success");
    t.recordStart("2", "Read", {});
    t.recordEnd("2", "success");
    t.recordStart("3", "Bash", {});
    t.recordEnd("3", "error");
    const bash = t.byTool("Bash");
    assert.equal(bash.length, 2);
    assert.ok(bash.every(e => e.toolName === "Bash"));
  });

  it("clear removes all entries", () => {
    const t = new ToolExecutionTimeline();
    t.recordStart("z", "Bash", {});
    t.recordEnd("z", "success");
    t.clear();
    assert.equal(t.entryCount(), 0);
  });

  it("ignores recordEnd for unknown id", () => {
    const t = new ToolExecutionTimeline();
    assert.doesNotThrow(() => t.recordEnd("unknown-id", "success"));
  });
});
