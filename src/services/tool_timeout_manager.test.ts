/**
 * TDD: ToolTimeoutManager - 工具执行超时管理器
 *
 * 对应 Claude Code 的工具超时保护机制
 * 使用 Promise.race 实现超时中断，支持工具级超时配置
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ToolTimeoutManager } from "./tool_timeout_manager.ts";

describe("ToolTimeoutManager", () => {
  describe("getToolTimeout", () => {
    it("returns defaultTimeout for unknown tool", () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      assert.equal(mgr.getToolTimeout("bash"), 5000);
    });

    it("returns tool-specific timeout when set", () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      mgr.setToolTimeout("bash", 30000);
      assert.equal(mgr.getToolTimeout("bash"), 30000);
    });

    it("tool timeout overrides default", () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 1000 });
      mgr.setToolTimeout("slow-tool", 60000);
      assert.equal(mgr.getToolTimeout("slow-tool"), 60000);
      assert.equal(mgr.getToolTimeout("other-tool"), 1000);
    });
  });

  describe("execute - success", () => {
    it("returns success result with value", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      const result = await mgr.execute("read", async () => "file content");
      assert.equal(result.success, true);
      assert.equal(result.value, "file content");
      assert.equal(result.timedOut, false);
    });

    it("records durationMs on success", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      const result = await mgr.execute("read", async () => 42);
      assert.ok(typeof result.durationMs === "number");
      assert.ok(result.durationMs! >= 0);
    });

    it("increments successCount in stats", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      await mgr.execute("read", async () => "ok");
      await mgr.execute("read", async () => "ok");
      const stats = mgr.getStats();
      assert.equal(stats.successCount, 2);
      assert.equal(stats.totalExecutions, 2);
    });
  });

  describe("execute - failure", () => {
    it("returns failure result when fn throws", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      const result = await mgr.execute("bash", async () => {
        throw new Error("command failed");
      });
      assert.equal(result.success, false);
      assert.equal(result.timedOut, false);
      assert.ok(result.error instanceof Error);
    });

    it("increments errorCount on failure", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      await mgr.execute("bash", async () => { throw new Error("fail"); });
      const stats = mgr.getStats();
      assert.equal(stats.errorCount, 1);
      assert.equal(stats.timeoutCount, 0);
    });
  });

  describe("execute - timeout", () => {
    it("times out and returns timedOut=true", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 20 });
      const result = await mgr.execute("slow-tool", async () => {
        await new Promise(r => setTimeout(r, 200));
        return "done";
      });
      assert.equal(result.success, false);
      assert.equal(result.timedOut, true);
    });

    it("increments timeoutCount on timeout", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 20 });
      await mgr.execute("slow-tool", async () => {
        await new Promise(r => setTimeout(r, 200));
      });
      const stats = mgr.getStats();
      assert.equal(stats.timeoutCount, 1);
      assert.equal(stats.errorCount, 1);
    });

    it("uses tool-specific timeout not default", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      mgr.setToolTimeout("fast-timeout-tool", 20);
      const result = await mgr.execute("fast-timeout-tool", async () => {
        await new Promise(r => setTimeout(r, 200));
        return "done";
      });
      assert.equal(result.timedOut, true);
    });
  });

  describe("execute - zero timeout (unlimited)", () => {
    it("does not time out when defaultTimeout is 0", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 0 });
      const result = await mgr.execute("read", async () => {
        await new Promise(r => setTimeout(r, 30));
        return "done";
      });
      assert.equal(result.success, true);
      assert.equal(result.timedOut, false);
    });
  });

  describe("getStats / resetStats", () => {
    it("starts with all zeros", () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      const stats = mgr.getStats();
      assert.equal(stats.totalExecutions, 0);
      assert.equal(stats.successCount, 0);
      assert.equal(stats.errorCount, 0);
      assert.equal(stats.timeoutCount, 0);
    });

    it("resetStats clears all counters", async () => {
      const mgr = new ToolTimeoutManager({ defaultTimeout: 5000 });
      await mgr.execute("read", async () => "ok");
      mgr.resetStats();
      const stats = mgr.getStats();
      assert.equal(stats.totalExecutions, 0);
      assert.equal(stats.successCount, 0);
    });
  });
});
