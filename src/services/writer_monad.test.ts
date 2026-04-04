import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Writer,
  runWriter,
  execWriter,
  evalWriter,
  pureWriter,
  tell,
  mapWriter,
  bindWriter,
  listen,
} from "./writer_monad.js";

describe("WriterMonad", () => {
  it("creates a writer with value and log", () => {
    const w = Writer(42, ["computed 42"]);
    const [val, log] = runWriter(w);
    assert.equal(val, 42);
    assert.deepEqual(log, ["computed 42"]);
  });

  it("pureWriter has empty log", () => {
    const w = pureWriter<string[], number>(99);
    const [val, log] = runWriter(w);
    assert.equal(val, 99);
    assert.deepEqual(log, []);
  });

  it("tell appends to log", () => {
    const w = tell(["step 1"]);
    const [val, log] = runWriter(w);
    assert.equal(val, undefined);
    assert.deepEqual(log, ["step 1"]);
  });

  it("evalWriter returns just the value", () => {
    const w = Writer("hello", ["log"]);
    assert.equal(evalWriter(w), "hello");
  });

  it("execWriter returns just the log", () => {
    const w = Writer("hello", ["a", "b"]);
    assert.deepEqual(execWriter(w), ["a", "b"]);
  });

  it("mapWriter transforms the value", () => {
    const w = Writer(5, ["computed"]);
    const mapped = mapWriter(w, (n) => n * 2, (log) => log);
    assert.equal(evalWriter(mapped), 10);
    assert.deepEqual(execWriter(mapped), ["computed"]);
  });

  it("bindWriter chains and accumulates logs", () => {
    const w1 = Writer(3, ["got 3"]);
    const chained = bindWriter(w1, (n) => Writer(n * 2, [`doubled to ${n * 2}`]));
    assert.equal(evalWriter(chained), 6);
    assert.deepEqual(execWriter(chained), ["got 3", "doubled to 6"]);
  });

  it("listen exposes the log alongside the value", () => {
    const w = Writer(10, ["a", "b"]);
    const [pair, log] = runWriter(listen(w));
    assert.deepEqual(pair, [10, ["a", "b"]]);
    assert.deepEqual(log, ["a", "b"]);
  });

  it("chained computation builds full audit trail", () => {
    const factorial = (n: number): Writer<string[], number> => {
      if (n <= 1) return Writer(1, [`base: 1`]);
      return bindWriter(factorial(n - 1), (prev) =>
        Writer(prev * n, [`${prev} * ${n} = ${prev * n}`])
      );
    };
    const w = factorial(4);
    assert.equal(evalWriter(w), 24);
    const log = execWriter(w);
    assert.equal(log[0], "base: 1");
    assert.equal(log[log.length - 1], "6 * 4 = 24");
  });
});
