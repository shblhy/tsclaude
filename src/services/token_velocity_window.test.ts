import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TokenVelocityWindow } from "./token_velocity_window.js";

describe("TokenVelocityWindow", () => {
  describe("addSample", () => {
    it("adds a token velocity sample", () => {
      const w = new TokenVelocityWindow(5000);
      w.addSample(100, Date.now());
      assert.equal(w.getSampleCount(), 1);
    });

    it("multiple samples accumulate", () => {
      const w = new TokenVelocityWindow(5000);
      w.addSample(100, Date.now());
      w.addSample(200, Date.now());
      assert.equal(w.getSampleCount(), 2);
    });
  });

  describe("eviction", () => {
    it("evicts samples older than window size", () => {
      const w = new TokenVelocityWindow(1000); // 1 second window
      const old = Date.now() - 2000; // 2 seconds ago
      w.addSample(100, old);
      w.addSample(50, Date.now());
      w.evictExpired();
      assert.equal(w.getSampleCount(), 1);
    });

    it("keeps samples within window", () => {
      const w = new TokenVelocityWindow(10000);
      w.addSample(100, Date.now());
      w.addSample(200, Date.now());
      w.evictExpired();
      assert.equal(w.getSampleCount(), 2);
    });
  });

  describe("getTotalTokens", () => {
    it("returns 0 when no samples", () => {
      const w = new TokenVelocityWindow(5000);
      assert.equal(w.getTotalTokens(), 0);
    });

    it("sums all sample tokens", () => {
      const w = new TokenVelocityWindow(5000);
      w.addSample(100, Date.now());
      w.addSample(200, Date.now());
      assert.equal(w.getTotalTokens(), 300);
    });

    it("excludes expired samples from total", () => {
      const w = new TokenVelocityWindow(1000);
      w.addSample(999, Date.now() - 2000); // expired
      w.addSample(100, Date.now());
      w.evictExpired();
      assert.equal(w.getTotalTokens(), 100);
    });
  });

  describe("getVelocity (tokens per second)", () => {
    it("returns 0 when no samples", () => {
      const w = new TokenVelocityWindow(5000);
      assert.equal(w.getVelocity(), 0);
    });

    it("calculates tokens per second over window", () => {
      const w = new TokenVelocityWindow(1000); // 1 second window
      const now = Date.now();
      w.addSample(100, now - 500); // 500ms ago
      w.addSample(100, now);
      // 200 tokens in 1 second window = ~200 tokens/sec
      const v = w.getVelocity();
      assert.ok(v > 0);
    });

    it("higher token count produces higher velocity", () => {
      const w1 = new TokenVelocityWindow(1000);
      const w2 = new TokenVelocityWindow(1000);
      const now = Date.now();
      w1.addSample(100, now);
      w2.addSample(1000, now);
      assert.ok(w2.getVelocity() > w1.getVelocity());
    });
  });

  describe("getAveragePerSample", () => {
    it("returns 0 when no samples", () => {
      const w = new TokenVelocityWindow(5000);
      assert.equal(w.getAveragePerSample(), 0);
    });

    it("calculates average tokens per sample", () => {
      const w = new TokenVelocityWindow(5000);
      w.addSample(100, Date.now());
      w.addSample(200, Date.now());
      w.addSample(300, Date.now());
      assert.equal(w.getAveragePerSample(), 200);
    });
  });

  describe("getPeakTokens", () => {
    it("returns 0 when no samples", () => {
      const w = new TokenVelocityWindow(5000);
      assert.equal(w.getPeakTokens(), 0);
    });

    it("returns the max sample value", () => {
      const w = new TokenVelocityWindow(5000);
      w.addSample(100, Date.now());
      w.addSample(500, Date.now());
      w.addSample(200, Date.now());
      assert.equal(w.getPeakTokens(), 500);
    });
  });

  describe("reset", () => {
    it("clears all samples", () => {
      const w = new TokenVelocityWindow(5000);
      w.addSample(100, Date.now());
      w.reset();
      assert.equal(w.getSampleCount(), 0);
      assert.equal(w.getTotalTokens(), 0);
    });
  });

  describe("formatVelocity", () => {
    it("formats velocity as tokens/s string", () => {
      const w = new TokenVelocityWindow(5000);
      const formatted = w.formatVelocity(123.456);
      assert.ok(formatted.includes("123") || formatted.includes("124"));
      assert.ok(formatted.includes("/s"));
    });

    it("formats zero velocity", () => {
      const w = new TokenVelocityWindow(5000);
      assert.equal(w.formatVelocity(0), "0 tok/s");
    });
  });
});
