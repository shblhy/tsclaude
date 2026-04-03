import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolExecutionPlanBuilder, ExecutionStrategy } from "./tool_execution_plan_builder.ts";

describe("ToolExecutionPlanBuilder", () => {
  it("builds an empty plan for no tool calls", () => {
    const builder = new ToolExecutionPlanBuilder();
    const plan = builder.build([]);
    assert.equal(plan.steps.length, 0);
  });

  it("wraps a single tool call as a sequential step", () => {
    const builder = new ToolExecutionPlanBuilder();
    const calls = [{ id: "tc1", name: "Read", input: { file_path: "/a" } }];
    const plan = builder.build(calls);
    assert.equal(plan.steps.length, 1);
    assert.equal(plan.steps[0].calls[0].id, "tc1");
    assert.equal(plan.steps[0].strategy, ExecutionStrategy.SEQUENTIAL);
  });

  it("groups concurrent-safe tools into a parallel step", () => {
    const builder = new ToolExecutionPlanBuilder({
      concurrentSafeTools: new Set(["Read", "Glob", "Grep"]),
    });
    const calls = [
      { id: "tc1", name: "Read", input: {} },
      { id: "tc2", name: "Glob", input: {} },
      { id: "tc3", name: "Grep", input: {} },
    ];
    const plan = builder.build(calls);
    assert.equal(plan.steps.length, 1);
    assert.equal(plan.steps[0].strategy, ExecutionStrategy.PARALLEL);
    assert.equal(plan.steps[0].calls.length, 3);
  });

  it("separates non-concurrent tools into individual sequential steps", () => {
    const builder = new ToolExecutionPlanBuilder({
      concurrentSafeTools: new Set(["Read"]),
    });
    const calls = [
      { id: "tc1", name: "Bash", input: {} },
      { id: "tc2", name: "Edit", input: {} },
    ];
    const plan = builder.build(calls);
    assert.equal(plan.steps.length, 2);
    assert.equal(plan.steps[0].strategy, ExecutionStrategy.SEQUENTIAL);
    assert.equal(plan.steps[1].strategy, ExecutionStrategy.SEQUENTIAL);
  });

  it("mixed: parallel reads followed by sequential bash", () => {
    const builder = new ToolExecutionPlanBuilder({
      concurrentSafeTools: new Set(["Read", "Glob"]),
    });
    const calls = [
      { id: "tc1", name: "Read", input: {} },
      { id: "tc2", name: "Glob", input: {} },
      { id: "tc3", name: "Bash", input: {} },
    ];
    const plan = builder.build(calls);
    assert.equal(plan.steps.length, 2);
    assert.equal(plan.steps[0].strategy, ExecutionStrategy.PARALLEL);
    assert.equal(plan.steps[0].calls.length, 2);
    assert.equal(plan.steps[1].strategy, ExecutionStrategy.SEQUENTIAL);
    assert.equal(plan.steps[1].calls[0].id, "tc3");
  });

  it("totalCallCount matches input length", () => {
    const builder = new ToolExecutionPlanBuilder();
    const calls = [
      { id: "tc1", name: "Read", input: {} },
      { id: "tc2", name: "Bash", input: {} },
    ];
    const plan = builder.build(calls);
    assert.equal(plan.totalCallCount, 2);
  });

  it("stepCount returns number of execution steps", () => {
    const builder = new ToolExecutionPlanBuilder({
      concurrentSafeTools: new Set(["Read"]),
    });
    const calls = [
      { id: "tc1", name: "Read", input: {} },
      { id: "tc2", name: "Bash", input: {} },
    ];
    const plan = builder.build(calls);
    assert.equal(plan.stepCount, 2);
  });

  it("isFullyParallel when all tools are concurrent safe", () => {
    const builder = new ToolExecutionPlanBuilder({
      concurrentSafeTools: new Set(["Read", "Glob"]),
    });
    const calls = [
      { id: "tc1", name: "Read", input: {} },
      { id: "tc2", name: "Glob", input: {} },
    ];
    const plan = builder.build(calls);
    assert.equal(plan.isFullyParallel, true);
  });

  it("isFullyParallel false when any tool is sequential", () => {
    const builder = new ToolExecutionPlanBuilder({
      concurrentSafeTools: new Set(["Read"]),
    });
    const calls = [
      { id: "tc1", name: "Read", input: {} },
      { id: "tc2", name: "Bash", input: {} },
    ];
    const plan = builder.build(calls);
    assert.equal(plan.isFullyParallel, false);
  });

  it("describe returns readable summary", () => {
    const builder = new ToolExecutionPlanBuilder({
      concurrentSafeTools: new Set(["Read"]),
    });
    const calls = [
      { id: "tc1", name: "Read", input: {} },
      { id: "tc2", name: "Bash", input: {} },
    ];
    const plan = builder.build(calls);
    const desc = plan.describe();
    assert.ok(desc.includes("parallel") || desc.includes("sequential"));
  });
});
