import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { IntervalScheduler } from "./interval_scheduler.ts";

describe("IntervalScheduler", () => {
  it("registers task with idle status", () => {
    const scheduler = new IntervalScheduler();
    scheduler.register({ name: "t1", intervalMs: 1000, handler: () => {} });
    assert.equal(scheduler.getStatus("t1"), "idle");
  });

  it("starts task and changes status to running", () => {
    const scheduler = new IntervalScheduler();
    scheduler.register({ name: "t1", intervalMs: 1000, handler: () => {} });
    scheduler.start("t1");
    assert.equal(scheduler.getStatus("t1"), "running");
    scheduler.stopAll();
  });

  it("stops task and changes status to stopped", () => {
    const scheduler = new IntervalScheduler();
    scheduler.register({ name: "t1", intervalMs: 1000, handler: () => {} });
    scheduler.start("t1");
    scheduler.stop("t1");
    assert.equal(scheduler.getStatus("t1"), "stopped");
  });

  it("throws when starting unregistered task", () => {
    const scheduler = new IntervalScheduler();
    assert.throws(() => scheduler.start("unknown"), /not found/);
  });

  it("runNow executes handler immediately", () => {
    const scheduler = new IntervalScheduler();
    let count = 0;
    scheduler.register({ name: "t1", intervalMs: 60000, handler: () => count++ });
    scheduler.runNow("t1");
    assert.equal(count, 1);
  });

  it("lists registered tasks", () => {
    const scheduler = new IntervalScheduler();
    scheduler.register({ name: "a", intervalMs: 1000, handler: () => {} });
    scheduler.register({ name: "b", intervalMs: 2000, handler: () => {} });
    const tasks = scheduler.listTasks();
    assert.ok(tasks.includes("a"));
    assert.ok(tasks.includes("b"));
  });

  it("stopAll halts all running tasks", () => {
    const scheduler = new IntervalScheduler();
    scheduler.register({ name: "a", intervalMs: 1000, handler: () => {} });
    scheduler.register({ name: "b", intervalMs: 1000, handler: () => {} });
    scheduler.start("a");
    scheduler.start("b");
    scheduler.stopAll();
    assert.equal(scheduler.getStatus("a"), "stopped");
    assert.equal(scheduler.getStatus("b"), "stopped");
  });

  it("unregisters a task", () => {
    const scheduler = new IntervalScheduler();
    scheduler.register({ name: "t1", intervalMs: 1000, handler: () => {} });
    scheduler.unregister("t1");
    assert.equal(scheduler.listTasks().includes("t1"), false);
  });

  it("executes task at interval", async () => {
    const scheduler = new IntervalScheduler();
    let count = 0;
    scheduler.register({ name: "t1", intervalMs: 20, handler: () => count++ });
    scheduler.start("t1");
    await new Promise(r => setTimeout(r, 70));
    scheduler.stop("t1");
    assert.ok(count >= 2, `expected >= 2 calls, got ${count}`);
  });
});
