/**
 * TDD: StreamSpeedTracker - 流式输出速度追踪器
 *
 * 对应 Claude Code 的流式输出速度统计
 * 追踪 chars/sec 和 tokens/sec，用于实时性能显示
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StreamSpeedTracker } from "./stream_speed.ts";

describe("StreamSpeedTracker", () => {
  describe("getStats - before start", () => {
    it("returns all zeros before start is called", () => {
      const tracker = new StreamSpeedTracker();
      const stats = tracker.getStats();
      assert.equal(stats.totalChars, 0);
      assert.equal(stats.estimatedTokens, 0);
      assert.equal(stats.elapsedMs, 0);
      assert.equal(stats.charsPerSecond, 0);
      assert.equal(stats.tokensPerSecond, 0);
    });
  });

  describe("addChars", () => {
    it("accumulates chars after start", () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(100);
      tracker.addChars(50);
      const stats = tracker.getStats();
      assert.equal(stats.totalChars, 150);
    });

    it("does not accumulate chars when not started (silent no-op)", () => {
      const tracker = new StreamSpeedTracker();
      tracker.addChars(100);
      const stats = tracker.getStats();
      assert.equal(stats.totalChars, 0);
    });
  });

  describe("getStats - after start", () => {
    it("elapsedMs is positive after some time", async () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      await new Promise(r => setTimeout(r, 20));
      const stats = tracker.getStats();
      assert.ok(stats.elapsedMs >= 1);
    });

    it("estimatedTokens is chars divided by 3.5 rounded", () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(350);
      const stats = tracker.getStats();
      assert.equal(stats.estimatedTokens, 100); // 350 / 3.5 = 100
    });

    it("charsPerSecond is positive when chars added", async () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(1000);
      await new Promise(r => setTimeout(r, 20));
      const stats = tracker.getStats();
      assert.ok(stats.charsPerSecond > 0);
    });

    it("tokensPerSecond is positive when chars added", async () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(700);
      await new Promise(r => setTimeout(r, 20));
      const stats = tracker.getStats();
      assert.ok(stats.tokensPerSecond > 0);
    });
  });

  describe("start - resets counters", () => {
    it("calling start again resets totalChars", () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(500);
      tracker.start(); // restart
      const stats = tracker.getStats();
      assert.equal(stats.totalChars, 0);
    });
  });

  describe("formatSpeed", () => {
    it("returns empty string before 100ms elapsed", () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(100);
      // immediately after start, elapsedMs < 100
      const result = tracker.formatSpeed();
      assert.equal(result, "");
    });

    it("returns tok/s string after some time", async () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(700);
      await new Promise(r => setTimeout(r, 120));
      const result = tracker.formatSpeed();
      assert.ok(result.includes("tok/s"));
    });

    it("returns empty string when not started", () => {
      const tracker = new StreamSpeedTracker();
      const result = tracker.formatSpeed();
      assert.equal(result, "");
    });
  });

  describe("reset", () => {
    it("returns all zeros after reset", () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(200);
      tracker.reset();
      const stats = tracker.getStats();
      assert.equal(stats.totalChars, 0);
      assert.equal(stats.elapsedMs, 0);
    });

    it("formatSpeed returns empty after reset", () => {
      const tracker = new StreamSpeedTracker();
      tracker.start();
      tracker.addChars(200);
      tracker.reset();
      assert.equal(tracker.formatSpeed(), "");
    });
  });
});
