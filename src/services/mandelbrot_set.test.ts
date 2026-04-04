import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mandelbrotIterations, isMandelbrot, mandelbrotAscii, juliaIterations } from "./mandelbrot_set.js";

describe("Mandelbrot Set", () => {
  it("origin (0,0) is in the set", () => {
    assert.equal(isMandelbrot(0, 0), true);
  });

  it("(2,2) is outside the set", () => {
    assert.equal(isMandelbrot(2, 2), false);
  });

  it("(-2, 0) is on boundary and in set", () => {
    assert.equal(isMandelbrot(-2, 0), true);
  });

  it("returns max iterations for points inside", () => {
    const iters = mandelbrotIterations(0, 0, 100);
    assert.equal(iters, 100);
  });

  it("returns low iterations for points far outside", () => {
    const iters = mandelbrotIterations(10, 10, 100);
    assert.ok(iters < 5);
  });

  it("generates ASCII art grid", () => {
    const art = mandelbrotAscii(20, 10);
    assert.equal(art.length, 10);
    assert.equal(art[0].length, 20);
  });

  it("Julia set iterations work", () => {
    const iters = juliaIterations(0, 0, -0.7, 0.27, 100);
    assert.ok(iters >= 0 && iters <= 100);
  });
});
