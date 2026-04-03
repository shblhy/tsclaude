/**
 * TDD: ApiRequestDedup - API 请求去重缓存
 *
 * 对应 Claude Code 的请求去重机制
 * 在短时间窗口内防止重复发送相同请求，飞行中请求共享 Promise
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ApiRequestDedup } from "./api_request_dedup.ts";

describe("ApiRequestDedup", () => {
  describe("call - cache hit", () => {
    it("returns cached result on second call within window", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 5000 });
      let callCount = 0;
      const fn = async () => { callCount++; return "result"; };

      await dedup.call("key1", fn);
      const result = await dedup.call("key1", fn);

      assert.equal(result, "result");
      assert.equal(callCount, 1); // fn called only once
    });

    it("increments dedupHits on cache hit", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 5000 });
      await dedup.call("key1", async () => "r");
      await dedup.call("key1", async () => "r");
      const stats = dedup.getStats();
      assert.equal(stats.dedupHits, 1);
      assert.equal(stats.actualCalls, 1);
      assert.equal(stats.totalRequests, 2);
    });

    it("calls fn again after cache expires", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 30 });
      let callCount = 0;
      const fn = async () => { callCount++; return "result"; };

      await dedup.call("key1", fn);
      await new Promise(r => setTimeout(r, 50));
      await dedup.call("key1", fn);

      assert.equal(callCount, 2);
    });
  });

  describe("call - in-flight dedup", () => {
    it("shares in-flight promise for concurrent same-key calls", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 5000 });
      let callCount = 0;
      const fn = async () => {
        callCount++;
        await new Promise(r => setTimeout(r, 20));
        return "result";
      };

      const [r1, r2] = await Promise.all([
        dedup.call("key1", fn),
        dedup.call("key1", fn),
      ]);

      assert.equal(r1, "result");
      assert.equal(r2, "result");
      assert.equal(callCount, 1); // only one actual call
    });
  });

  describe("call - failure not cached", () => {
    it("does not cache failed calls", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 5000 });
      let callCount = 0;
      const fn = async () => {
        callCount++;
        if (callCount === 1) throw new Error("first call fails");
        return "ok";
      };

      await assert.rejects(() => dedup.call("key1", fn));
      const result = await dedup.call("key1", fn);
      assert.equal(result, "ok");
      assert.equal(callCount, 2);
    });
  });

  describe("invalidate", () => {
    it("forces a new call after invalidation", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 5000 });
      let callCount = 0;
      const fn = async () => { callCount++; return "result"; };

      await dedup.call("key1", fn);
      dedup.invalidate("key1");
      await dedup.call("key1", fn);

      assert.equal(callCount, 2);
    });
  });

  describe("clear", () => {
    it("forces a new call after clear", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 5000 });
      let callCount = 0;
      const fn = async () => { callCount++; return "result"; };

      await dedup.call("key1", fn);
      dedup.clear();
      await dedup.call("key1", fn);

      assert.equal(callCount, 2);
    });
  });

  describe("LRU eviction", () => {
    it("evicts oldest entry when maxEntries exceeded", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 60000, maxEntries: 2 });
      let counts: Record<string, number> = {};
      const fn = (k: string) => async () => { counts[k] = (counts[k] ?? 0) + 1; return k; };

      await dedup.call("a", fn("a"));
      await new Promise(r => setTimeout(r, 5)); // ensure different lastAccessed
      await dedup.call("b", fn("b"));
      await new Promise(r => setTimeout(r, 5));
      // Adding "c" should evict "a" (oldest)
      await dedup.call("c", fn("c"));
      // "a" should now be re-fetched (evicted)
      await dedup.call("a", fn("a"));

      assert.equal(counts["a"], 2);
    });
  });

  describe("getStats / resetStats", () => {
    it("starts at zero", () => {
      const dedup = new ApiRequestDedup();
      const stats = dedup.getStats();
      assert.equal(stats.totalRequests, 0);
      assert.equal(stats.dedupHits, 0);
      assert.equal(stats.actualCalls, 0);
    });

    it("resetStats clears counters", async () => {
      const dedup = new ApiRequestDedup({ windowMs: 5000 });
      await dedup.call("k", async () => "v");
      dedup.resetStats();
      const stats = dedup.getStats();
      assert.equal(stats.totalRequests, 0);
      assert.equal(stats.actualCalls, 0);
    });
  });
});
