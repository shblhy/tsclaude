import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Cont,
  runCont,
  pureCont,
  mapCont,
  bindCont,
  callCC,
  reset,
  shift,
} from "./cont_monad.js";

describe("ContMonad", () => {
  it("runCont with identity returns value", () => {
    const c = pureCont<number, number>(42);
    assert.equal(runCont(c, (x) => x), 42);
  });

  it("maps over value", () => {
    const c = pureCont<number, number>(5);
    const mapped = mapCont(c, (n) => n * 3);
    assert.equal(runCont(mapped, (x) => x), 15);
  });

  it("binds two continuations", () => {
    const c = pureCont<number, number>(10);
    const bound = bindCont(c, (n) => pureCont<number, number>(n + 5));
    assert.equal(runCont(bound, (x) => x), 15);
  });

  it("callCC enables early exit", () => {
    // Compute sum 1..n but exit early if value exceeds threshold
    const computation = callCC<number, number>((exit) =>
      bindCont(pureCont<number, number>(3), (a) =>
        bindCont(pureCont<number, number>(7), (b) => {
          if (a + b > 8) return exit(999); // early exit
          return pureCont<number, number>(a + b);
        })
      )
    );
    assert.equal(runCont(computation, (x) => x), 999);
  });

  it("callCC normal flow when threshold not exceeded", () => {
    const computation = callCC<number, number>((exit) =>
      bindCont(pureCont<number, number>(2), (a) =>
        bindCont(pureCont<number, number>(3), (b) => {
          if (a + b > 100) return exit(999);
          return pureCont<number, number>(a + b);
        })
      )
    );
    assert.equal(runCont(computation, (x) => x), 5);
  });

  it("Cont wraps continuation directly", () => {
    const c = Cont<string, number>((k) => k(42).length);
    const result = runCont(c, (n) => `value=${n}`);
    assert.equal(result, 8); // "value=42".length
  });

  it("chains multiple steps preserving continuation", () => {
    const steps = bindCont(
      pureCont<number, number>(1),
      (a) => bindCont(
        pureCont<number, number>(a + 2),
        (b) => pureCont<number, number>(b * 4)
      )
    );
    assert.equal(runCont(steps, (x) => x), 12);
  });
});
