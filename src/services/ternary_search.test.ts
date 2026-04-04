import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ternarySearchMin, ternarySearchMax,
  ternarySearchMinDiscrete, ternarySearchMaxDiscrete
} from "./ternary_search.js";

const EPS = 1e-7;

describe("TernarySearch", () => {
  it("finds minimum of x^2 near 0", () => {
    const result = ternarySearchMin((x) => x * x, -10, 10);
    assert.ok(Math.abs(result - 0) < EPS);
  });

  it("finds maximum of -(x-3)^2 at x=3", () => {
    const result = ternarySearchMax((x) => -(x - 3) * (x - 3), 0, 10);
    assert.ok(Math.abs(result - 3) < EPS);
  });

  it("finds minimum of (x-5)^2 + 2 at x=5", () => {
    const result = ternarySearchMin((x) => (x - 5) * (x - 5) + 2, 0, 20);
    assert.ok(Math.abs(result - 5) < EPS);
  });

  it("finds maximum of sin in [0, pi]", () => {
    const result = ternarySearchMax(Math.sin, 0, Math.PI);
    assert.ok(Math.abs(result - Math.PI / 2) < EPS);
  });

  it("discrete min of x^2 - 6x + 10 on [0,10] at x=3", () => {
    const f = (x: number) => x * x - 6 * x + 10;
    const result = ternarySearchMinDiscrete(f, 0, 10);
    assert.equal(result, 3);
  });

  it("discrete max of -(x-7)^2 on [0,20] at x=7", () => {
    const f = (x: number) => -(x - 7) * (x - 7);
    const result = ternarySearchMaxDiscrete(f, 0, 20);
    assert.equal(result, 7);
  });

  it("handles boundary minimum at lo", () => {
    // Strictly decreasing on [0,5], minimum at right boundary
    const result = ternarySearchMin((x) => -x, 0, 5);
    assert.ok(Math.abs(result - 5) < EPS);
  });

  it("handles non-integer optimal position", () => {
    // (x - 2.5)^2 has minimum at 2.5
    const result = ternarySearchMin((x) => (x - 2.5) * (x - 2.5), 0, 5);
    assert.ok(Math.abs(result - 2.5) < 1e-6);
  });
});
