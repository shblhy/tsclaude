import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolResultCostAuditor } from "./tool_result_cost_auditor.js";

describe("ToolResultCostAuditor", () => {
  it("starts with zero total bytes", () => {
    const auditor = new ToolResultCostAuditor();
    assert.equal(auditor.totalBytes, 0);
  });

  it("records a tool result and tracks bytes", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("Read", "hello world");
    assert.equal(auditor.totalBytes, 11);
  });

  it("accumulates bytes across multiple records", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("Read", "abc");
    auditor.record("Bash", "defgh");
    assert.equal(auditor.totalBytes, 8);
  });

  it("byTool returns per-tool byte totals", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("Read", "hello");
    auditor.record("Read", "world!");
    auditor.record("Bash", "ok");
    const byTool = auditor.byTool();
    assert.equal(byTool["Read"], 11);
    assert.equal(byTool["Bash"], 2);
  });

  it("toolCount returns number of distinct tools", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("Read", "x");
    auditor.record("Bash", "y");
    auditor.record("Read", "z");
    assert.equal(auditor.toolCount, 2);
  });

  it("recordCount tracks total record calls", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("A", "x");
    auditor.record("B", "yy");
    auditor.record("A", "zzz");
    assert.equal(auditor.recordCount, 3);
  });

  it("topTool returns the tool with most bytes", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("Bash", "very long output here");
    auditor.record("Read", "hi");
    assert.equal(auditor.topTool, "Bash");
  });

  it("topTool returns undefined when no records", () => {
    const auditor = new ToolResultCostAuditor();
    assert.equal(auditor.topTool, undefined);
  });

  it("averageBytesPerRecord computes correctly", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("T", "aa");    // 2
    auditor.record("T", "bbbb"); // 4
    assert.equal(auditor.averageBytesPerRecord, 3);
  });

  it("clear resets all state", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("X", "data");
    auditor.clear();
    assert.equal(auditor.totalBytes, 0);
    assert.equal(auditor.recordCount, 0);
    assert.equal(auditor.toolCount, 0);
  });

  it("exceedsThreshold returns true when totalBytes > threshold", () => {
    const auditor = new ToolResultCostAuditor();
    auditor.record("T", "x".repeat(100));
    assert.equal(auditor.exceedsThreshold(50), true);
    assert.equal(auditor.exceedsThreshold(200), false);
  });
});
