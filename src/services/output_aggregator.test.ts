import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { OutputAggregator } from "./output_aggregator.js";

describe("OutputAggregator", () => {
  it("records output for a tool call id", () => {
    const agg = new OutputAggregator();
    agg.record("t1", { output: "result A" });
    assert.deepEqual(agg.get("t1"), { output: "result A" });
  });

  it("returns undefined for unknown id", () => {
    const agg = new OutputAggregator();
    assert.equal(agg.get("missing"), undefined);
  });

  it("isComplete returns false until all expected ids arrive", () => {
    const agg = new OutputAggregator(["t1", "t2"]);
    agg.record("t1", { output: "a" });
    assert.equal(agg.isComplete(), false);
    agg.record("t2", { output: "b" });
    assert.equal(agg.isComplete(), true);
  });

  it("all returns all recorded outputs in insertion order", () => {
    const agg = new OutputAggregator();
    agg.record("t1", { output: "x" });
    agg.record("t2", { output: "y" });
    const all = agg.all();
    assert.equal(all.length, 2);
    assert.equal(all[0].id, "t1");
    assert.equal(all[1].id, "t2");
  });

  it("merge combines all outputs into an array", () => {
    const agg = new OutputAggregator();
    agg.record("t1", { output: "foo" });
    agg.record("t2", { output: "bar" });
    const merged = agg.merge();
    assert.equal(merged.length, 2);
    assert.ok(merged.some((r) => r.output === "foo"));
    assert.ok(merged.some((r) => r.output === "bar"));
  });

  it("hasError detects error outputs", () => {
    const agg = new OutputAggregator();
    agg.record("t1", { output: "ok" });
    agg.record("t2", { output: "", error: "timeout" });
    assert.equal(agg.hasError(), true);
  });

  it("hasError returns false when no errors", () => {
    const agg = new OutputAggregator();
    agg.record("t1", { output: "ok" });
    assert.equal(agg.hasError(), false);
  });

  it("errors returns only error results", () => {
    const agg = new OutputAggregator();
    agg.record("t1", { output: "ok" });
    agg.record("t2", { output: "", error: "fail" });
    assert.equal(agg.errors().length, 1);
    assert.equal(agg.errors()[0].id, "t2");
  });

  it("count tracks number of recorded outputs", () => {
    const agg = new OutputAggregator();
    assert.equal(agg.count, 0);
    agg.record("t1", { output: "a" });
    assert.equal(agg.count, 1);
  });

  it("clear resets all state", () => {
    const agg = new OutputAggregator(["t1"]);
    agg.record("t1", { output: "x" });
    agg.clear();
    assert.equal(agg.count, 0);
    assert.equal(agg.isComplete(), false);
  });
});
