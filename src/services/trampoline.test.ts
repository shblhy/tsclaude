import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Trampoline,
  Done,
  Bounce,
  run,
  trampolineFact,
  trampolineFib,
  trampolineEvenOdd,
} from "./trampoline.js";

describe("Trampoline", () => {
  it("Done returns value immediately", () => {
    const t = Done(42);
    assert.equal(run(t), 42);
  });

  it("Bounce defers computation", () => {
    const t: Trampoline<number> = Bounce(() => Done(99));
    assert.equal(run(t), 99);
  });

  it("deeply nested Bounce does not overflow stack", () => {
    // Build 100000 levels of Bounce
    let t: Trampoline<number> = Done(0);
    for (let i = 0; i < 100000; i++) {
      const prev = t;
      t = Bounce(() => prev);
    }
    assert.equal(run(t), 0);
  });

  it("trampolineFact computes factorial correctly", () => {
    assert.equal(trampolineFact(0), 1n);
    assert.equal(trampolineFact(1), 1n);
    assert.equal(trampolineFact(5), 120n);
    assert.equal(trampolineFact(10), 3628800n);
  });

  it("trampolineFact handles large n without overflow", () => {
    const result = trampolineFact(100);
    assert.ok(result > 0n);
  });

  it("trampolineFib computes fibonacci", () => {
    assert.equal(trampolineFib(0), 0);
    assert.equal(trampolineFib(1), 1);
    assert.equal(trampolineFib(10), 55);
    assert.equal(trampolineFib(20), 6765);
  });

  it("trampolineEvenOdd works via mutual recursion", () => {
    assert.equal(trampolineEvenOdd(0), true);
    assert.equal(trampolineEvenOdd(1), false);
    assert.equal(trampolineEvenOdd(100), true);
    assert.equal(trampolineEvenOdd(999), false);
  });
});
