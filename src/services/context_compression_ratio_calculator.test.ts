import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ContextCompressionRatioCalculator } from "./context_compression_ratio_calculator.js";

describe("ContextCompressionRatioCalculator", () => {
  const c = new ContextCompressionRatioCalculator();

  describe("calculateRatio", () => {
    it("returns 1.0 when sizes are equal (no compression)", () => {
      assert.equal(c.calculateRatio(1000, 1000), 1.0);
    });

    it("returns 0.5 when output is half input", () => {
      assert.equal(c.calculateRatio(1000, 500), 0.5);
    });

    it("returns 0 when output is 0 (total compression)", () => {
      assert.equal(c.calculateRatio(1000, 0), 0);
    });

    it("returns > 1 when output is larger than input (expansion)", () => {
      assert.ok(c.calculateRatio(100, 200) > 1.0);
    });

    it("returns 0 for zero original size", () => {
      assert.equal(c.calculateRatio(0, 0), 0);
    });
  });

  describe("calculateSavingsPercent", () => {
    it("returns 50 for half-size compression", () => {
      assert.equal(c.calculateSavingsPercent(1000, 500), 50);
    });

    it("returns 0 for no compression", () => {
      assert.equal(c.calculateSavingsPercent(1000, 1000), 0);
    });

    it("returns 100 for full compression to zero", () => {
      assert.equal(c.calculateSavingsPercent(1000, 0), 100);
    });

    it("returns negative for expansion", () => {
      assert.ok(c.calculateSavingsPercent(100, 200) < 0);
    });

    it("returns 0 for zero original", () => {
      assert.equal(c.calculateSavingsPercent(0, 0), 0);
    });
  });

  describe("isEffective", () => {
    it("returns true when savings exceed threshold", () => {
      assert.equal(c.isEffective(1000, 300, 0.5), true);
    });

    it("returns false when savings below threshold", () => {
      assert.equal(c.isEffective(1000, 900, 0.5), false);
    });

    it("uses default threshold of 0.2 when not specified", () => {
      // 30% savings > 20% threshold
      assert.equal(c.isEffective(1000, 700), true);
      // 10% savings < 20% threshold
      assert.equal(c.isEffective(1000, 900), false);
    });
  });

  describe("recordCompression", () => {
    it("records compression events and accumulates stats", () => {
      const calc = new ContextCompressionRatioCalculator();
      calc.recordCompression(1000, 600);
      calc.recordCompression(2000, 800);
      const stats = calc.getStats();
      assert.equal(stats.eventCount, 2);
      assert.ok(stats.totalOriginal > 0);
      assert.ok(stats.totalCompressed > 0);
    });

    it("overall ratio reflects total original vs total compressed", () => {
      const calc = new ContextCompressionRatioCalculator();
      calc.recordCompression(1000, 500);
      calc.recordCompression(1000, 500);
      const stats = calc.getStats();
      assert.equal(stats.overallRatio, 0.5);
    });
  });

  describe("getStats", () => {
    it("returns zero stats for no events", () => {
      const calc = new ContextCompressionRatioCalculator();
      const stats = calc.getStats();
      assert.equal(stats.eventCount, 0);
      assert.equal(stats.totalOriginal, 0);
      assert.equal(stats.totalCompressed, 0);
      assert.equal(stats.overallRatio, 0);
    });
  });

  describe("formatRatio", () => {
    it("formats 0.5 as 50.0%", () => {
      assert.equal(c.formatRatio(0.5), "50.0%");
    });

    it("formats 1.0 as 100.0%", () => {
      assert.equal(c.formatRatio(1.0), "100.0%");
    });

    it("formats 0 as 0.0%", () => {
      assert.equal(c.formatRatio(0), "0.0%");
    });
  });

  describe("reset", () => {
    it("clears all recorded events", () => {
      const calc = new ContextCompressionRatioCalculator();
      calc.recordCompression(1000, 500);
      calc.reset();
      const stats = calc.getStats();
      assert.equal(stats.eventCount, 0);
    });
  });
});
