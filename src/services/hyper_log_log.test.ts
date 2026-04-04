import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HyperLogLog } from "./hyper_log_log.js";

describe("HyperLogLog", () => {
  it("estimates cardinality for small set", () => {
    const hll = new HyperLogLog(10);
    hll.add("a");
    hll.add("b");
    hll.add("c");
    const est = hll.estimate();
    // 允许较大误差，但应 > 0
    assert.ok(est > 0);
  });

  it("deduplicates same elements", () => {
    const hll = new HyperLogLog(10);
    hll.add("x");
    hll.add("x");
    hll.add("x");
    const est = hll.estimate();
    assert.ok(est < 10);
  });

  it("estimates large cardinality within 30% error", () => {
    const hll = new HyperLogLog(12);
    const n = 1000;
    for (let i = 0; i < n; i++) hll.add(`item-${i}`);
    const est = hll.estimate();
    assert.ok(est >= n * 0.7 && est <= n * 1.3, `estimate ${est} out of range`);
  });

  it("merge combines two sketches", () => {
    const hll1 = new HyperLogLog(10);
    const hll2 = new HyperLogLog(10);
    hll1.add("a");
    hll2.add("b");
    hll1.merge(hll2);
    assert.ok(hll1.estimate() >= 1);
  });
});
