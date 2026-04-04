import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AliasMethod } from "./alias_method.js";

describe("AliasMethod", () => {
  it("samples from uniform distribution", () => {
    const am = new AliasMethod([0.25, 0.25, 0.25, 0.25]);
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < 10000; i++) {
      counts[am.sample()]++;
    }
    // Each should be roughly 2500
    for (const c of counts) {
      assert.ok(c > 1800 && c < 3200, `count ${c} out of expected range`);
    }
  });

  it("samples from weighted distribution", () => {
    const am = new AliasMethod([0.1, 0.4, 0.5]);
    const counts = [0, 0, 0];
    for (let i = 0; i < 10000; i++) {
      counts[am.sample()]++;
    }
    // Expected: ~1000, ~4000, ~5000
    assert.ok(counts[2] > counts[1], "index 2 should have most samples");
    assert.ok(counts[1] > counts[0], "index 1 should have more than index 0");
  });

  it("handles single element", () => {
    const am = new AliasMethod([1.0]);
    assert.equal(am.sample(), 0);
  });

  it("handles two elements", () => {
    const am = new AliasMethod([0.7, 0.3]);
    const counts = [0, 0];
    for (let i = 0; i < 1000; i++) {
      counts[am.sample()]++;
    }
    assert.ok(counts[0] > counts[1]);
  });

  it("throws on empty weights", () => {
    assert.throws(() => new AliasMethod([]), /empty/i);
  });

  it("throws on negative weights", () => {
    assert.throws(() => new AliasMethod([0.5, -0.1, 0.6]), /negative/i);
  });

  it("normalizes unnormalized weights", () => {
    const am = new AliasMethod([1, 2, 3]); // sum = 6
    const counts = [0, 0, 0];
    for (let i = 0; i < 6000; i++) {
      counts[am.sample()]++;
    }
    // Expected: ~1000, ~2000, ~3000
    assert.ok(counts[2] > counts[1] && counts[1] > counts[0]);
  });

  it("sampleMany returns correct count", () => {
    const am = new AliasMethod([0.5, 0.5]);
    const samples = am.sampleMany(100);
    assert.equal(samples.length, 100);
    assert.ok(samples.every(s => s === 0 || s === 1));
  });
});
