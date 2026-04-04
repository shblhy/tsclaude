import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EDFScheduler, Job } from "./edf_scheduler.js";

describe("EDFScheduler", () => {
  it("schedules jobs by earliest deadline first", () => {
    const scheduler = new EDFScheduler();
    scheduler.addJob({ id: "A", deadline: 10, executionTime: 3 });
    scheduler.addJob({ id: "B", deadline: 5, executionTime: 2 });
    scheduler.addJob({ id: "C", deadline: 8, executionTime: 2 });

    const order = scheduler.schedule();
    // B (deadline 5) should run first, then C (8), then A (10)
    assert.equal(order[0].id, "B");
    assert.equal(order[1].id, "C");
    assert.equal(order[2].id, "A");
  });

  it("detects deadline feasibility", () => {
    const scheduler = new EDFScheduler();
    scheduler.addJob({ id: "A", deadline: 3, executionTime: 2 });
    scheduler.addJob({ id: "B", deadline: 5, executionTime: 2 });
    scheduler.addJob({ id: "C", deadline: 7, executionTime: 2 });

    const result = scheduler.isFeasible();
    assert.equal(result, true); // 2 <= 3, 4 <= 5, 6 <= 7
  });

  it("detects infeasible schedule", () => {
    const scheduler = new EDFScheduler();
    scheduler.addJob({ id: "A", deadline: 2, executionTime: 3 });
    scheduler.addJob({ id: "B", deadline: 4, executionTime: 3 });

    const result = scheduler.isFeasible();
    assert.equal(result, false); // 3 > 2 (A misses deadline)
  });

  it("computes makespan", () => {
    const scheduler = new EDFScheduler();
    scheduler.addJob({ id: "A", deadline: 10, executionTime: 3 });
    scheduler.addJob({ id: "B", deadline: 5, executionTime: 4 });

    assert.equal(scheduler.makespan(), 7); // 4 + 3
  });

  it("handles single job", () => {
    const scheduler = new EDFScheduler();
    scheduler.addJob({ id: "only", deadline: 100, executionTime: 5 });
    const order = scheduler.schedule();
    assert.equal(order.length, 1);
    assert.equal(order[0].id, "only");
    assert.equal(scheduler.isFeasible(), true);
  });

  it("handles tie-breaking by job id", () => {
    const scheduler = new EDFScheduler();
    scheduler.addJob({ id: "B", deadline: 5, executionTime: 1 });
    scheduler.addJob({ id: "A", deadline: 5, executionTime: 1 });
    const order = scheduler.schedule();
    // Same deadline: A before B (alphabetical)
    assert.equal(order[0].id, "A");
  });
});
