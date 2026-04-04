import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StateT, runStateT, evalStateT, execStateT } from "./monad_transformer.js";

describe("MonadTransformer - StateT", () => {
  // StateT s Maybe a
  it("runs stateful computation with Maybe context (some)", () => {
    const comp = StateT<number, number | null>((s) => [s * 2, s + 1]);
    const result = runStateT(comp, 5);
    assert.deepEqual(result, [10, 6]);
  });

  it("evaluates state returning value only", () => {
    const comp = StateT<number, number>((s) => [s * 3, s]);
    assert.equal(evalStateT(comp, 4), 12);
  });

  it("executes state returning final state only", () => {
    const comp = StateT<number, number>((s) => [s, s + 10]);
    assert.equal(execStateT(comp, 7), 17);
  });

  it("chains stateful computations with bind", () => {
    const get = StateT<number, number>((s) => [s, s]);
    const put = (n: number) => StateT<number, void>(() => [undefined, n]);
    const modify = (f: (s: number) => number) =>
      StateT<number, void>((s) => [undefined, f(s)]);

    // get >>= \x -> put (x * 2) >> get
    const chained = StateT<number, number>((s0) => {
      const [x, s1] = runStateT(get, s0);
      const [, s2] = runStateT(put(x * 2), s1);
      const [y, s3] = runStateT(get, s2);
      return [y, s3];
    });

    assert.deepEqual(runStateT(chained, 5), [10, 10]);
  });

  it("maps over the value in state", () => {
    const comp = StateT<string, number>((s) => [s.length, s + "!"]);
    // map: apply function to value
    const mapped = StateT<string, string>((s) => {
      const [v, s2] = runStateT(comp, s);
      return [String(v) + " chars", s2];
    });
    assert.deepEqual(runStateT(mapped, "hello"), ["5 chars", "hello!"]);
  });

  it("supports get and put primitives", () => {
    const getState = StateT<number, number>((s) => [s, s]);
    const putState = (n: number) => StateT<number, void>(() => [undefined, n]);

    const [val, st] = runStateT(getState, 42);
    assert.equal(val, 42);
    assert.equal(st, 42);

    const [, st2] = runStateT(putState(99), 0);
    assert.equal(st2, 99);
  });
});
