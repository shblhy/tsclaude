import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { brentCycleDetect, brentFindCycleStart } from "./brent_cycle.js";

describe("brentCycleDetect", () => {
  it("detects cycle in simple sequence", () => {
    // f(x) = (x + 1) % 6, starting at 0: 0->1->2->3->4->5->0->...
    const f = (x: number) => (x + 1) % 6;
    const result = brentCycleDetect(0, f);
    assert.equal(result.mu, 0);    // cycle start
    assert.equal(result.lambda, 6); // cycle length
  });

  it("detects cycle with tail", () => {
    // sequence: 0->1->2->3->4->2->3->4->... (cycle starts at index 2, length 3)
    const seq = [1, 2, 3, 4, 2];
    const f = (x: number) => seq[x];
    const result = brentCycleDetect(0, f);
    assert.equal(result.lambda, 3); // cycle length is 3 (2->3->4->2)
    assert.equal(result.mu, 2);     // cycle starts at index 2
  });

  it("detects self-loop", () => {
    const f = (_x: number) => 5;
    const result = brentCycleDetect(5, f);
    assert.equal(result.lambda, 1);
    assert.equal(result.mu, 0);
  });

  it("detects 2-cycle", () => {
    // 0->1->0->...
    const f = (x: number) => 1 - x;
    const result = brentCycleDetect(0, f);
    assert.equal(result.lambda, 2);
    assert.equal(result.mu, 0);
  });
});

describe("brentFindCycleStart", () => {
  it("finds cycle start correctly", () => {
    const seq = [1, 2, 3, 4, 2];
    const f = (x: number) => seq[x];
    const { mu, lambda } = brentFindCycleStart(0, f);
    assert.equal(mu, 2);
    assert.equal(lambda, 3);
  });
});
