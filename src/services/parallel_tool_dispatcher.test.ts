/**
 * TDD: ParallelToolDispatcher - 并行工具调度器
 *
 * 对应 Claude Code 的 isConcurrencySafe() 并行调度机制
 * 并发安全工具并行执行，非并发安全工具串行执行，保留原始顺序
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ParallelToolDispatcher } from "./parallel_tool_dispatcher.ts";
import type { ToolInvocation } from "./parallel_tool_dispatcher.ts";

function makeInvocation(
  id: string,
  toolName: string,
  isConcurrencySafe: boolean,
  result: string = "ok",
  delayMs: number = 0,
): ToolInvocation {
  return {
    id,
    toolName,
    input: {},
    isConcurrencySafe,
    execute: async () => {
      if (delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
      return { content: result, isError: false };
    },
  };
}

describe("ParallelToolDispatcher", () => {
  describe("dispatch - empty input", () => {
    it("returns empty array for empty invocations", async () => {
      const d = new ParallelToolDispatcher();
      const results = await d.dispatch([]);
      assert.deepEqual(results, []);
    });
  });

  describe("dispatch - single tool", () => {
    it("executes single concurrent-safe tool and returns result", async () => {
      const d = new ParallelToolDispatcher();
      const inv = makeInvocation("1", "read", true, "file content");
      const results = await d.dispatch([inv]);
      assert.equal(results.length, 1);
      assert.equal(results[0]!.id, "1");
      assert.equal(results[0]!.result.content, "file content");
      assert.equal(results[0]!.result.isError, false);
    });

    it("executes single non-concurrent tool serially", async () => {
      const d = new ParallelToolDispatcher();
      const inv = makeInvocation("1", "bash", false, "output");
      const results = await d.dispatch([inv]);
      assert.equal(results[0]!.result.content, "output");
    });
  });

  describe("dispatch - concurrent tools", () => {
    it("executes multiple concurrent-safe tools in parallel", async () => {
      const d = new ParallelToolDispatcher();
      const executionOrder: string[] = [];
      const invocations: ToolInvocation[] = [
        {
          id: "1", toolName: "read", input: {}, isConcurrencySafe: true,
          execute: async () => {
            await new Promise(r => setTimeout(r, 20));
            executionOrder.push("1");
            return { content: "r1", isError: false };
          },
        },
        {
          id: "2", toolName: "glob", input: {}, isConcurrencySafe: true,
          execute: async () => {
            executionOrder.push("2");
            return { content: "r2", isError: false };
          },
        },
      ];
      const results = await d.dispatch(invocations);
      // Results should be in original order regardless of execution order
      assert.equal(results[0]!.id, "1");
      assert.equal(results[1]!.id, "2");
    });

    it("preserves original order in results", async () => {
      const d = new ParallelToolDispatcher();
      const invs = [
        makeInvocation("a", "read", true, "A"),
        makeInvocation("b", "glob", true, "B"),
        makeInvocation("c", "grep", true, "C"),
      ];
      const results = await d.dispatch(invs);
      assert.equal(results[0]!.id, "a");
      assert.equal(results[1]!.id, "b");
      assert.equal(results[2]!.id, "c");
    });
  });

  describe("dispatch - serial tools", () => {
    it("executes non-concurrent tools one at a time", async () => {
      const d = new ParallelToolDispatcher();
      const executionLog: number[] = [];
      const invocations: ToolInvocation[] = [
        {
          id: "1", toolName: "bash", input: {}, isConcurrencySafe: false,
          execute: async () => {
            executionLog.push(1);
            return { content: "r1", isError: false };
          },
        },
        {
          id: "2", toolName: "bash", input: {}, isConcurrencySafe: false,
          execute: async () => {
            executionLog.push(2);
            return { content: "r2", isError: false };
          },
        },
      ];
      await d.dispatch(invocations);
      assert.deepEqual(executionLog, [1, 2]);
    });
  });

  describe("dispatch - mixed concurrent and serial", () => {
    it("runs concurrent group before serial tool", async () => {
      const d = new ParallelToolDispatcher();
      const invs = [
        makeInvocation("r1", "read", true, "read-result"),
        makeInvocation("r2", "glob", true, "glob-result"),
        makeInvocation("b1", "bash", false, "bash-result"),
      ];
      const results = await d.dispatch(invs);
      assert.equal(results[0]!.result.content, "read-result");
      assert.equal(results[1]!.result.content, "glob-result");
      assert.equal(results[2]!.result.content, "bash-result");
    });
  });

  describe("dispatch - error handling", () => {
    it("captures tool error without failing other tools", async () => {
      const d = new ParallelToolDispatcher();
      const invocations: ToolInvocation[] = [
        {
          id: "ok", toolName: "read", input: {}, isConcurrencySafe: true,
          execute: async () => ({ content: "success", isError: false }),
        },
        {
          id: "fail", toolName: "glob", input: {}, isConcurrencySafe: true,
          execute: async () => { throw new Error("permission denied"); },
        },
      ];
      const results = await d.dispatch(invocations);
      assert.equal(results[0]!.result.isError, false);
      assert.equal(results[1]!.result.isError, true);
      assert.ok(results[1]!.result.content.includes("permission denied"));
    });
  });

  describe("getStats / resetStats", () => {
    it("starts with all zeros", () => {
      const d = new ParallelToolDispatcher();
      const stats = d.getStats();
      assert.equal(stats.totalInvocations, 0);
      assert.equal(stats.parallelGroups, 0);
      assert.equal(stats.serialCount, 0);
    });

    it("tracks totalInvocations across dispatches", async () => {
      const d = new ParallelToolDispatcher();
      await d.dispatch([makeInvocation("1", "read", true)]);
      await d.dispatch([makeInvocation("2", "read", true), makeInvocation("3", "glob", true)]);
      assert.equal(d.getStats().totalInvocations, 3);
    });

    it("tracks serialCount for non-concurrent tools", async () => {
      const d = new ParallelToolDispatcher();
      await d.dispatch([makeInvocation("1", "bash", false)]);
      await d.dispatch([makeInvocation("2", "bash", false)]);
      assert.equal(d.getStats().serialCount, 2);
    });

    it("resetStats clears all counters", async () => {
      const d = new ParallelToolDispatcher();
      await d.dispatch([makeInvocation("1", "read", true)]);
      d.resetStats();
      const stats = d.getStats();
      assert.equal(stats.totalInvocations, 0);
    });
  });
});
