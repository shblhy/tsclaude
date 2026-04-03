/**
 * TDD: PreventSleep - 防休眠服务
 *
 * 对应 Claude Code 的 preventSleep.ts
 * 使用引用计数管理 caffeinate 进程生命周期，防止 API 调用期间系统休眠
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PreventSleep } from "./prevent_sleep.ts";

describe("PreventSleep", () => {
  describe("refCount management", () => {
    it("starts with refCount 0", () => {
      const ps = new PreventSleep({ dryRun: true });
      assert.equal(ps.getRefCount(), 0);
    });

    it("increments refCount on start", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      assert.equal(ps.getRefCount(), 1);
    });

    it("accumulates refCount for multiple starts", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      ps.start();
      ps.start();
      assert.equal(ps.getRefCount(), 3);
    });

    it("decrements refCount on stop", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      ps.start();
      ps.stop();
      assert.equal(ps.getRefCount(), 1);
    });

    it("does not go below 0 on excess stop calls", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.stop();
      ps.stop();
      assert.equal(ps.getRefCount(), 0);
    });
  });

  describe("isActive", () => {
    it("returns false initially", () => {
      const ps = new PreventSleep({ dryRun: true });
      assert.equal(ps.isActive(), false);
    });

    it("returns true after start", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      assert.equal(ps.isActive(), true);
    });

    it("returns false when refCount drops to 0", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      ps.stop();
      assert.equal(ps.isActive(), false);
    });
  });

  describe("forceStop", () => {
    it("resets refCount to 0 regardless of count", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      ps.start();
      ps.start();
      ps.forceStop();
      assert.equal(ps.getRefCount(), 0);
      assert.equal(ps.isActive(), false);
    });
  });

  describe("getCaffeinateArgs", () => {
    it("includes -i flag", () => {
      const ps = new PreventSleep({ dryRun: true });
      assert.ok(ps.getCaffeinateArgs().includes("-i"));
    });

    it("uses custom timeoutSeconds", () => {
      const ps = new PreventSleep({ dryRun: true, timeoutSeconds: 600 });
      const args = ps.getCaffeinateArgs();
      assert.ok(args.includes("600"));
    });

    it("uses default timeout 300", () => {
      const ps = new PreventSleep({ dryRun: true });
      const args = ps.getCaffeinateArgs();
      assert.ok(args.includes("300"));
    });
  });

  describe("getEvents", () => {
    it("records start events", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      const events = ps.getEvents();
      assert.ok(events.some(e => e.type === "start"));
    });

    it("records stop events", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      ps.stop();
      const events = ps.getEvents();
      assert.ok(events.some(e => e.type === "stop"));
    });

    it("records force_stop event", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      ps.forceStop();
      const events = ps.getEvents();
      assert.ok(events.some(e => e.type === "force_stop"));
    });

    it("events contain timestamp and refCount", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      const events = ps.getEvents();
      assert.ok(events[0].timestamp > 0);
      assert.ok(typeof events[0].refCount === "number");
    });

    it("returns a copy, not the internal array", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      const events1 = ps.getEvents();
      ps.stop();
      assert.equal(events1.length, 1); // not mutated
    });
  });

  describe("dryRun - no process spawned", () => {
    it("getProcessPid returns null in dryRun mode", () => {
      const ps = new PreventSleep({ dryRun: true });
      ps.start();
      assert.equal(ps.getProcessPid(), null);
    });
  });
});
