import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ReservoirSampling } from "./reservoir_sampling.js";

describe("ReservoirSampling", () => {
  it("returns k items from stream of exactly k", () => {
    const rs = new ReservoirSampling<number>(3);
    rs.add(1); rs.add(2); rs.add(3);
    const sample = rs.getSample();
    assert.equal(sample.length, 3);
    assert.deepEqual(sample.sort((a,b)=>a-b), [1,2,3]);
  });

  it("returns k items from stream larger than k", () => {
    const rs = new ReservoirSampling<number>(3);
    for (let i = 1; i <= 100; i++) rs.add(i);
    assert.equal(rs.getSample().length, 3);
  });

  it("all samples are from original stream", () => {
    const rs = new ReservoirSampling<number>(5);
    const items = new Set<number>();
    for (let i = 1; i <= 50; i++) { rs.add(i); items.add(i); }
    for (const s of rs.getSample()) {
      assert.ok(items.has(s), `${s} not in original stream`);
    }
  });

  it("produces roughly uniform distribution", () => {
    const counts = new Array(10).fill(0);
    for (let trial = 0; trial < 10000; trial++) {
      const rs = new ReservoirSampling<number>(3);
      for (let i = 0; i < 10; i++) rs.add(i);
      for (const s of rs.getSample()) counts[s]++;
    }
    // Each item should appear ~3000 times (10000 * 3/10)
    for (const c of counts) {
      assert.ok(c > 2000 && c < 4000, `count ${c} out of expected range`);
    }
  });

  it("handles stream smaller than k", () => {
    const rs = new ReservoirSampling<number>(5);
    rs.add(1); rs.add(2);
    assert.equal(rs.getSample().length, 2);
  });

  it("tracks count", () => {
    const rs = new ReservoirSampling<number>(3);
    assert.equal(rs.count, 0);
    rs.add(1); rs.add(2);
    assert.equal(rs.count, 2);
  });

  it("supports string items", () => {
    const rs = new ReservoirSampling<string>(2);
    ["a","b","c","d","e"].forEach(s => rs.add(s));
    const sample = rs.getSample();
    assert.equal(sample.length, 2);
  });

  it("fromArray samples from array", () => {
    const sample = ReservoirSampling.fromArray([1,2,3,4,5,6,7,8,9,10], 4);
    assert.equal(sample.length, 4);
    assert.ok(sample.every(x => x >= 1 && x <= 10));
  });
});
