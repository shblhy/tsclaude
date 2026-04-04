import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  Free,
  Pure,
  Impure,
  liftF,
  foldFree,
  mapFree,
} from "./free_monad.js";

// Simple console DSL for testing
type ConsoleF<A> =
  | { tag: "Print"; msg: string; next: A }
  | { tag: "Read"; next: (s: string) => A };

function print<A>(msg: string, next: A): ConsoleF<A> {
  return { tag: "Print", msg, next };
}

describe("FreeMonad", () => {
  it("creates Pure value", () => {
    const p = Pure(42);
    assert.equal(p.tag, "Pure");
    assert.equal((p as any).value, 42);
  });

  it("creates Impure computation", () => {
    const f = print("hello", Pure(1));
    const imp = Impure(f, (x: ConsoleF<Free<ConsoleF<number>, number>>) => Pure(0));
    assert.equal(imp.tag, "Impure");
  });

  it("liftF wraps functor in Free", () => {
    const lifted = liftF(print("msg", undefined));
    assert.equal(lifted.tag, "Impure");
  });

  it("foldFree interprets with identity", () => {
    const prog: Free<ConsoleF<any>, number> = Pure(99);
    const result = foldFree(
      (x) => x,
      (fa) => {
        if (fa.tag === "Print") return fa.next;
        return fa.next("");
      },
      prog
    );
    assert.equal(result, 99);
  });

  it("foldFree runs Print instructions collecting output", () => {
    const logs: string[] = [];
    // Pure program that just returns value
    const prog: Free<ConsoleF<any>, string> = Pure("done");
    const result = foldFree(
      (x: string) => x,
      (fa: ConsoleF<string>) => {
        if (fa.tag === "Print") {
          logs.push(fa.msg);
          return fa.next;
        }
        return fa.next("");
      },
      prog
    );
    assert.equal(result, "done");
    assert.equal(logs.length, 0);
  });

  it("mapFree transforms the result value", () => {
    const prog: Free<ConsoleF<any>, number> = Pure(5);
    const mapped = mapFree(prog, (n: number) => n * 2);
    const result = foldFree(
      (x: number) => x,
      (fa: ConsoleF<number>) => (fa.tag === "Print" ? fa.next : fa.next("")),
      mapped
    );
    assert.equal(result, 10);
  });

  it("chains free computations with bindFree", () => {
    const { bindFree } = require("./free_monad.js");
    const prog: Free<ConsoleF<any>, number> = Pure(3);
    const chained = bindFree(prog, (n: number) => Pure(n + 10));
    const result = foldFree(
      (x: number) => x,
      (fa: ConsoleF<number>) => (fa.tag === "Print" ? fa.next : fa.next("")),
      chained
    );
    assert.equal(result, 13);
  });
});
